import React from "react";

const ReservationFooter = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-0">
      <div className="max-w-full px-6 py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p>© 2025 AutoMate. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ReservationFooter;
