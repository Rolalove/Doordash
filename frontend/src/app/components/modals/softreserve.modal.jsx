"use client";
import Image from "next/image";
import { FaCalendarAlt, FaClock, FaMapMarkerAlt } from "react-icons/fa";
import React, { useEffect, useState } from "react";

const SoftReserveModal = () => {
  // Initial time in seconds (24 hours)
  const initialTime = 60 * 60 * 24;
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    const timerInterval = setInterval(() => {
      setTimeRemaining((prevTime) => {
        if (prevTime === 0) {
          clearInterval(timerInterval);
          // Perform actions when the timer reaches zero
          console.log("Countdown complete!");
          return 0;
        } else {
          return prevTime - 1;
        }
      });
    }, 1000);

    // Cleanup the interval when the component unmounts
    return () => clearInterval(timerInterval);
  }, []); // The empty dependency array ensures the effect runs only once on mount

  // Convert seconds to hours, minutes, and seconds
  const hours = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;
  return (
    <>
      <div className="w-full mx-auto">
        {/* SOft Reservation Confirmation */}
        <div className="bg-[#F0FDF4] text-[#0D542B] items-center flex flex-col gap-2 p-2 ">
          <Image
            src="/icons/confirm.svg"
            alt="reservation confirmation"
            width={80}
            height={80}
          />
          <h1 className="text-xl">Soft Reservation Created</h1>
          <p className="text-[#008236] font-light">
            A confirmation email has been sent to hello.olanre@gmail.com
          </p>
        </div>
        {/* Soft reserve count down */}
        <div className="w-[90%] bg-[#FFFBEB] border border-[#FEE685] text-[#7B3306] rounded mx-auto p-4 text-center">
          <p className="">Reservation expires in</p>
          <div className="grid grid-cols-3 w-75 gap-5 text-lg mx-auto mt-2">
            <div className="bg-white  p-4 rounded">
              {hours} <br /> <p className="text-sm">hours</p>
            </div>
            <div className="bg-white  py-4 rounded">
              {minutes} <br /> <p className="text-sm">min</p>
            </div>
            <div className="bg-white  py-4 rounded">
              {seconds} <br />
              <p className="text-sm">secs</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Order Summary Card */}
          <div className=" text-black">
            <h2 className="text-lg font-medium mb-4">Order Summary</h2>
            <div className="bg-gray-100 rounded-xl p-6 shadow-sm">
              <p className="text-gray-500 text-sm mb-2">Vehicle</p>
              <p className="font-semibold text-lg">Mercedes GLC</p>

              {/* Pickup & Return */}
              <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
                <div>
                  <div className="flex items-center gap-2 text-[#717182]">
                    <FaCalendarAlt />
                    <span className="font-medium">Pickup</span>
                  </div>
                  <p>Sat, Oct 4, 2025</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[#717182]">
                    <FaCalendarAlt />{" "}
                    <span className="font-medium">Return</span>
                  </div>
                  <p>Thu, Oct 9, 2025</p>
                </div>
              </div>

              {/* Time & Location */}
              <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                <div>
                  <div className="flex items-center gap-2 text-[#717182]">
                    <FaClock /> <span className="font-medium">Time</span>
                  </div>
                  <p>16:06</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[#717182]">
                    <FaMapMarkerAlt />{" "}
                    <span className="font-medium">Location</span>
                  </div>
                  <p>Airport</p>
                </div>
              </div>

              <hr className="my-4" />

              {/* Pricing */}
              <div className="flex justify-between text-sm text-gray-600">
                <span>Daily rate (5 days)</span>
                <span>$600.00</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Taxes & fees</span>
                <span>$90.00</span>
              </div>

              <div className="flex justify-between mt-3 text-lg font-semibold">
                <span>Total</span>
                <span>$690.00</span>
              </div>

              <hr className="my-4" />

              {/* User Info */}
              <div className="text-sm text-gray-600">
                <p>Booked by</p>
                <p className="font-medium">Lanre TheAde</p>
                <p className="text-gray-400">hello.olanre@gmail.com</p>
              </div>
            </div>
          </div>
          {/* Special Offer */}
          <div>
            <h2 className="text-lg font-medium mb-4 text-black">
              Special Offer
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-sm">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                ✈️ Create an Account
              </h3>
              <ul className="text-blue-700 space-y-2">
                <li>
                  ✔ Priority booking protection - your reservation won't be
                  overridden
                </li>
                <li>✔ 10% discount on your next 3 rentals</li>
                <li>✔ Free upgrades when available</li>
                <li>✔ Manage and modify your bookings anytime</li>
                <li>✔ Earn loyalty points for free rentals</li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="mt-26 flex flex-col gap-3">
              <button className="cursor-pointer w-full bg-black text-white py-3 rounded-lg shadow hover:bg-gray-900 transition">
                Secure My Booking
              </button>
              <button className="cursor-pointer w-full border border-gray-300 py-3 rounded-lg hover:bg-gray-100 transition text-black">
                I'll Do This Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SoftReserveModal;
