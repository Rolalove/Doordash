"use client";
import Image from "next/image";
import { FaCalendarAlt, FaClock, FaMapMarkerAlt } from "react-icons/fa";
import React, { useEffect, useState } from "react";
import { format } from "date-fns";

const SoftReserveModal = ({ bookingData, reservationResponse, onClose }) => {
  const initialTime = 60 * 60 * 24;
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    const timerInterval = setInterval(() => {
      setTimeRemaining((prevTime) => {
        if (prevTime === 0) {
          clearInterval(timerInterval);
          console.log("Countdown complete!");
          return 0;
        } else {
          return prevTime - 1;
        }
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, []);

  const hours = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;

  if (!bookingData) return null;

  return (
    <div className="w-full max-h-[90vh]  max-w-4xl mx-auto overflow-y-auto bg-white rounded-lg">
      {/* Soft Reservation Confirmation */}
      <div className="bg-[#F0FDF4] text-[#0D542B] items-center flex flex-col gap-2 p-4 rounded-t-lg">
        <Image
          src="/icons/confirm.svg"
          alt="reservation confirmation"
          width={60}
          height={60}
        />
        <h1 className="text-xl font-semibold">Soft Reservation Created</h1>
        <p className="text-[#008236] font-light text-center">
          A confirmation email has been sent to {bookingData.email}
        </p>
      </div>

      {/* Soft reserve countdown */}
      <div className="w-[90%] bg-[#FFFBEB] border border-[#FEE685] text-[#7B3306] rounded mx-auto p-4 text-center my-6">
        <p className="mb-2 text-base">Reservation expires in</p>
        <div className="grid grid-cols-3 gap-5 max-w-sm mx-auto mt-2">
          <div className="bg-white px-2 py-3 rounded shadow">
            <div className="text-2xl font-bold">{hours}</div>
            <p className="text-sm text-[#BB4D00]">hours</p>
          </div>
          <div className="bg-white px-2 py-3 rounded shadow">
            <div className="text-2xl font-bold">{minutes}</div>
            <p className="text-sm text-[#BB4D00]">min</p>
          </div>
          <div className="bg-white px-2 py-3 rounded shadow">
            <div className="text-2xl font-bold">{seconds}</div>
            <p className="text-sm text-[#BB4D00]">secs</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 p-6">
        {/* Order Summary Card */}
        <div className="text-black">
          <h2 className="text-lg font-medium mb-4">Order Summary</h2>
          <div className="bg-gray-100 rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 text-sm mb-2">Vehicle</p>
            <p className="font-semibold text-lg">{bookingData.car_name}</p>

            {/* Pickup & Return */}
            <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
              <div>
                <div className="flex items-center gap-2 text-[#717182] mb-1">
                  <FaCalendarAlt size={14} />
                  <span className="font-medium">Pickup</span>
                </div>
                <p>
                  {format(new Date(bookingData.start_date), "EEE, MMM d, yyyy")}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-[#717182] mb-1">
                  <FaCalendarAlt size={14} />
                  <span className="font-medium">Return</span>
                </div>
                <p>
                  {format(new Date(bookingData.end_date), "EEE, MMM d, yyyy")}
                </p>
              </div>
            </div>

            {/* Time & Location */}
            <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
              <div>
                <div className="flex items-center gap-2 text-[#717182] mb-1">
                  <FaClock size={14} />
                  <span className="font-medium">Time</span>
                </div>
                <p>{bookingData.pickup_time}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-[#717182] mb-1">
                  <FaMapMarkerAlt size={14} />
                  <span className="font-medium">Location</span>
                </div>
                <p>{bookingData.pickup_location}</p>
              </div>
            </div>

            <hr className="my-4" />

            {/* Pricing */}
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>
                Daily rate ({bookingData.number_of_days}{" "}
                {bookingData.number_of_days === 1 ? "day" : "days"})
              </span>
              <span>${bookingData.total_price.toFixed(2)}</span>
            </div>

            <div className="flex justify-between mt-3 text-lg font-semibold">
              <span>Total</span>
              <span>${bookingData.total_price.toFixed(2)}</span>
            </div>

            <hr className="my-4" />

            {/* User Info */}
            <div className="text-sm text-gray-600">
              <p className="text-xs mb-1">Booked by</p>
              <p className="font-medium text-gray-900">
                {bookingData.firstName} {bookingData.surname}
              </p>
              <p className="text-gray-400">{bookingData.email}</p>
            </div>
          </div>
        </div>

        {/* Special Offer */}

        <div className="flex flex-col">
          <h2 className="text-lg font-medium mb-4 text-black">
            Speccial Offer
          </h2>
          <div className="flex justify-between flex-col flex-1">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-sm">
              <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                ✈️ Create an Account
              </h3>
              <ul className="text-blue-700 space-y-2">
                <li>
                  ✔ Priority booking protection - your reservation won&apos;t be
                  overridden
                </li>
                <li>✔ 10% discount on your next 3 rentals</li>
                <li>✔ Free upgrades when available</li>
                <li>✔ Manage and modify your bookings anytime</li>
                <li>✔ Earn loyalty points for free rentals</li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex flex-col gap-3">
              <button className="cursor-pointer w-full bg-black text-white py-3 rounded-lg shadow hover:bg-gray-900 transition">
                Secure My Booking
              </button>
              <button
                onClick={onClose}
                className="cursor-pointer w-full border border-gray-300 py-3 rounded-lg hover:bg-gray-100 transition text-black"
              >
                I&apos;ll Do This Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoftReserveModal;
