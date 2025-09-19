import React from "react";
import { motion } from "framer-motion";
import AnimatedBackground from "../Animation/BackgroundHome";

const courses = [
  {
    img: "https://images.unsplash.com/photo-1590650516494-0c8e4a4dd67e?w=1200&h=800&auto=format&fit=crop&q=60",
    title: "Color Psychology in UI: How to Choose the Right Palette",
    category: "UI/UX design",
  },
  {
    img: "https://images.unsplash.com/photo-1714974528646-ea024a3db7a7?w=1200&h=800&auto=format&fit=crop&q=60",
    title: "Design Systems: Building Consistent UI",
    category: "UI/UX design",
  },
  {
    img: "https://images.unsplash.com/photo-1713947501966-34897f21162e?w=1200&h=800&auto=format&fit=crop&q=60",
    title: "Modern Typography Techniques",
    category: "UI/UX design",
  },
  {
    img: "https://images.unsplash.com/photo-1590650516494-0c8e4a4dd67e?w=1200&h=800&auto=format&fit=crop&q=60",
    title: "Interactive Prototyping in Figma",
    category: "UI/UX design",
  },
];

const AboutUs = () => {
  return (
    <div className="px-4 md:px-16 py-12">
    <AnimatedBackground />
      <h1 className="text-3xl mt-5 font-semibold text-center mx-auto">
        Latest Course
      </h1>
      <p className="text-sm text-slate-500 text-center mt-4 max-w-lg mx-auto">
        Stay ahead of the curve with fresh content on code, design, startups,
        and everything in between.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-8 pt-12">
        {courses.map((course, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className="max-w-72 w-full rounded-xl overflow-hidden bg-white shadow-md hover:shadow-xl hover:-translate-y-2 hover:scale-105 transition-all duration-300 cursor-pointer"
          >
            <img className="w-full h-48 object-cover" src={course.img} alt={course.title} />
            <div className="p-4">
              <h3 className="text-base text-slate-900 font-medium">{course.title}</h3>
              <p className="text-xs text-indigo-600 font-medium mt-1">{course.category}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AboutUs;
