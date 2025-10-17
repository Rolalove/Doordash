"use client";
import React from 'react';
import { ArrowLeft, Car, Phone, Mail } from 'lucide-react';

export default function NoReservations() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="py-6 px-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <button className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to listings</span>
          </button>
        </div>
      </header>

      
      <main className="flex-1 flex items-start justify-center py-6 px-4 pt-12">
        <div className="w-full max-w-md">
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
            
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-20 md:w-24 h-20 md:h-24 rounded-full bg-gray-100 flex items-center justify-center">
                  <Car className="w-8 md:w-10 h-8 md:h-10 text-gray-600" />
                </div>
                
                <div className="absolute top-2 right-0 w-2 h-2 rounded-full bg-gray-300"></div>
                <div className="absolute -bottom-1 left-8 w-1.5 h-1.5 rounded-full bg-gray-300"></div>
              </div>
            </div>

            
            <div className="text-center mb-8">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-3">
                No Reservations Yet
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Your journey starts here!<br />
                Browse our premium fleet and book your<br />
                perfect ride today.
              </p>
            </div>

            
            <button className="w-full bg-black text-white py-3 md:py-3.5 rounded-lg font-medium hover:bg-gray-900 transition-colors mb-8">
              Explore Our Fleet
            </button>

            
            <div className="flex justify-between items-center pt-6 border-t border-gray-100">
              <div className="text-center">
                <p className="text-xs font-medium text-gray-900">Premium</p>
                <p className="text-xs text-gray-500 mt-0.5">Vehicles</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-gray-900">Instant</p>
                <p className="text-xs text-gray-500 mt-0.5">Booking</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-gray-900">24/7</p>
                <p className="text-xs text-gray-500 mt-0.5">Support</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      
      <div className="mt-auto mb-8 px-4">
        <div className="max-w-full mx-6">
          <div className="bg-gray-100 border border-gray-200 rounded-lg p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">Need Help?</h3>
              <p className="text-xs text-gray-600">Contact our support team for assistance with your bookings.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap">
                <Phone className="w-4 h-4" />
                Call Support
              </button>
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap">
                <Mail className="w-4 h-4" />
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
}