"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { Car } from "lucide-react";

export default function NoReservations() {
  const router = useRouter();

  const handleExploreFleet = () => {
    router.push("/?scrollTo=available-cars");
  };

  return (
    <main className=" flex items-start justify-center py-6 px-4 pt-12">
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
            <p className="text-gray-500 text-base leading-relaxed">
              Your journey starts here!
              <br />
              Browse our premium fleet and book your
              <br />
              perfect ride today.
            </p>
          </div>

          <button
            onClick={handleExploreFleet}
            className="w-full bg-black text-white py-3 md:py-3.5 rounded-lg font-medium hover:bg-gray-900 transition-colors mb-8"
          >
            Explore Our Fleet
          </button>

          <div className="flex justify-between items-center pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900">Premium</p>
              <p className="text-xs text-gray-500 mt-0.5">Vehicles</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900">Instant</p>
              <p className="text-xs text-gray-500 mt-0.5">Booking</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900">24/7</p>
              <p className="text-xs text-gray-500 mt-0.5">Support</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
