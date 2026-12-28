import React from "react";
import { Link } from "react-router-dom";
import { HeartOff, ArrowLeft } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div className="flex-grow flex items-center justify-center px-4 py-16 relative">
      <div className="max-w-md w-full bg-white/40 backdrop-blur-md border border-white/40 shadow-xl rounded-[2rem] p-8 text-center relative z-10 hover:shadow-2xl transition-all duration-300">
        <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-2xl flex items-center justify-center text-red-500 shadow-inner">
          <HeartOff className="h-8 w-8" />
        </div>
        
        <h1 className="text-5xl font-extrabold text-neutral-800 tracking-tight mb-2">404</h1>
        <h2 className="text-lg font-bold text-neutral-700 mb-4">Page Not Found</h2>
        
        <p className="text-xs text-neutral-500 leading-relaxed mb-8">
          The campaign or page you are searching for might have completed, been paused, or moved to a different coordinate.
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-2 font-sans font-semibold text-xs text-white bg-green-600 hover:bg-green-700 px-5 py-3 rounded-full shadow-lg shadow-green-250 active:scale-95 transition-all duration-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Safety
        </Link>
      </div>
    </div>
  );
};
export default NotFound;
