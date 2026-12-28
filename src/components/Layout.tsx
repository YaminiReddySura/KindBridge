import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export const Layout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBFDFB] text-[#1F2937] transition-colors duration-200">
      {/* Subtle ambient green accent auras */}
      <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] bg-green-100/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-5%] w-[35%] h-[35%] bg-green-50/60 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[10%] w-[30%] h-[30%] bg-emerald-50/50 rounded-full blur-[120px] pointer-events-none" />

      <Navbar />
      
      {/* Main viewport */}
      <main className="flex-grow flex flex-col relative z-10">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};
export default Layout;
