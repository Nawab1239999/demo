import React from "react";
import Navbar from "../Component/Navbar";
import Model from "../Component/Model";
import AboutUs from "../Component/AboutUs";
import Footer from "../Component/Footer";
import Features from "../Component/Features";
import StudentSay from "../Component/StudentSay";

const Home = () => {
  return (
    <div>
      <Navbar />
      <Model />
      <AboutUs />
      <Features />
      <StudentSay />
      <Footer />
    </div>
  );
};

export default Home;
