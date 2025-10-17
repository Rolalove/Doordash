"use client";
import React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';

const MyReservation = () => {
  const carImageUrl = "img/reservation.jpg"; 

  return (
    <div className="min-h-screen bg-white">
      <div className="py-6 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="border border-gray-200 rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row gap-4">
              
              <div className="w-full md:w-36 h-48 md:h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                {carImageUrl ? (
                  <img 
                    src={carImageUrl} 
                    alt="Mercedes GLC" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
                    Add Car Image Above ↑
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg mb-0.5">Mercedes GLC</h3>
                    <p className="text-xs text-gray-500">SUV Booking #KM-2025-00189</p>
                  </div>
                  <span className="px-3 py-1 rounded-md text-xs font-semibold bg-yellow-50 text-yellow-600 border border-yellow-200 self-start">
                    Pending
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4">
                  
                  <div>
                    <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">Pick-up</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 mb-1">Oct 25, 2025</p>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs">2:00 PM</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="text-xs">Airport Terminal 2</span>
                    </div>
                  </div>

                  
                  <div>
                    <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-xs font-medium">Drop-off</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 mb-1">Oct 28, 2025</p>
                    <div className="flex items-center gap-1.5 text-gray-600">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs">11:00 AM</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="text-xs">Airport Terminal 2</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gray-100 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Total Price</p>
                    <div>
                      <span className="text-2xl font-bold text-gray-900">$360</span>
                      <span className="text-sm text-gray-500"> (3 days)</span>
                    </div>
                  </div>
                  <button className="w-full sm:w-auto px-5 py-2.5 rounded-lg font-semibold text-sm bg-black hover:bg-gray-900 text-white transition-colors">
                    Confirm Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="mt-12 mb-8 px-4">
        <div className="max-w-full mx-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">Need Help?</h3>
              <p className="text-xs text-gray-600">Contact our support team for assistance with your bookings</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call Support
              </button>
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Us
              </button>
            </div>
          </div>
        </div>
      </div>

      
      <footer className="bg-gray-900 text-gray-400 mt-0">
        <div className="max-w-full px-6 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <p>© 2025 AutoMate. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MyReservation;