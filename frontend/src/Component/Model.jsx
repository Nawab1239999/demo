import React from "react";
import { useNavigate } from "react-router-dom";

const Model = () => {

  const navigate = useNavigate();
  return (
    <div>
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap');

    * {
      font-family: 'Poppins', sans-serif;
    }
  `}</style>

  <section className="flex flex-col items-center justify-center mt-20 w-[100vw] h-screen text-center  bg-[url('https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/banners/image-1.png')] bg-cover bg-center bg-no-repeat">
    <h1 className="text-2xl md:text-3xl mb-0 mt-80 font-medium text-white max-w-2xl">
       Enhance your knowledge with real-time courses
    </h1>

    <div className="h-[3px] w-32 my-1 bg-gradient-to-l from-transparent to-indigo-600"></div>

    <p className="text-sm md:text-base text-white max-w-xl">
     
      Real-time learning for every dream, every career, every student.
    </p>

    <button  onClick={() => navigate("/user")} className="px-8 py-2.5 mt-4 text-sm bg-gradient-to-r from-indigo-600 to-violet-500 hover:scale-105 transition duration-300 text-white rounded-full">
      Get Started
    </button>
  </section>
</div>

  );
};

export default Model;
