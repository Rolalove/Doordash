"use client";
import React from "react";

const BookingPayment = () => {
  const handleBooking = () => {};
  return (
    <div className="border border-[#E5E5E5] rounded-xl flex items-center justify-center">
      <div className="   w-full max-w-sm">
        <div className="p-6 pb-4">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-gray-900">$95</span>
            <span className="text-gray-400 text-sm">/day</span>
          </div>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Pickup Location
            </label>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="pickup location"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pickup Date
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <input
                  type="date"
                  placeholder=""
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Return Date
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <input
                  type="date"
                  placeholder=""
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Time
            </label>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <input
                type="time"
                placeholder=""
                className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Daily rate (1 day)</span>
              <span className="font-medium text-gray-900">$95.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Taxes & fees</span>
              <span className="font-medium text-gray-900">$14.25</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="font-bold text-lg text-gray-900">$109.25</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={handleBooking}
              className="w-full bg-gray-900 hover:bg-black text-white font-medium py-3.5 rounded-lg transition-colors text-sm"
            >
              Book Now
            </button>
            <p className="text-center text-xs text-gray-400">
              You wont be charged yet
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPayment;
