"use client"; 
import React, { useState, useEffect } from 'react';

const SucessNotification = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 md:right-4 left-4 md:left-auto z-50 animate-slide-in-right">
      <div 
        className="rounded-lg shadow-lg p-4 w-full max-w-sm mx-auto md:mx-0"
        style={{ backgroundColor: 'rgba(234, 250, 238, 1)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-green-600 rounded-full p-1.5">
              <svg 
                className="w-3.5 h-3.5 text-white" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor" 
                strokeWidth="3"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  d="M5 13l4 4L19 7" 
                />
              </svg>
            </div>
            <h3 className="text-green-700 font-semibold text-sm">YOU GOT IT!</h3>
          </div>
          <button 
            onClick={() => setIsVisible(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="mb-3">
          <p className="text-gray-700 text-sm mb-1">
            Account created. You kept your car!
          </p>
          <p className="text-gray-600 text-sm">
            You&apos;ve earned <span className="font-bold">180 points</span> 💡
          </p>
        </div>

        <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm">
          View booking
        </button>
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slide-in-right {
          animation: slideInRight 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SucessNotification;