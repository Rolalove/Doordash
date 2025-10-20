"use client";
import React, { useState } from "react";
import { format } from "date-fns";
import { createGuestReservation } from "../lib/reservation";
import { TbCurrencyNaira } from "react-icons/tb";

const BookingSummary = ({ bookingData, onClose, onConfirm }) => {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!bookingData) return null;

  const handleConfirmReservation = async () => {
    if (!termsAccepted) {
      alert("Please accept the terms and conditions");
      return;
    }

    setIsLoading(true);

    try {
      // Prepare data for API
      const reservationData = {
        guest_email: bookingData.email,
        guest_name: bookingData.firstName + " " + bookingData.surname,
        car: bookingData.car_id,
        start_date: bookingData.start_date,
        end_date: bookingData.end_date,
        pickup_location: bookingData.pickup_location,
        pickup_time: bookingData.pickup_time,
        total_price: bookingData.total_price,
      };

      const response = await createGuestReservation(reservationData);

      // Pass the response to parent component
      onConfirm(response);
    } catch (error) {
      alert(`Failed to create reservation: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-6">
        <h2 className="text-xl font-semibold text-gray-900">Booking Summary</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
          disabled={isLoading}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-4">
            Reservation Details
          </h3>

          <div className="mb-6 pb-6 border-b border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Vehicle</p>
            <p className="text-sm text-gray-900">{bookingData.car_name}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-gray-400"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <p className="text-xs text-gray-500">Pickup</p>
              </div>
              <p className="text-sm text-gray-900">
                {format(new Date(bookingData.start_date), "MMM dd, yyyy")}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-gray-400"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <p className="text-xs text-gray-500">Return</p>
              </div>
              <p className="text-sm text-gray-900">
                {format(new Date(bookingData.end_date), "MMM dd, yyyy")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pb-6 border-b border-gray-200">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-gray-400"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <p className="text-xs text-gray-500">Location</p>
              </div>
              <p className="text-sm text-gray-900">
                {bookingData.pickup_location}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-gray-400"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <p className="text-xs text-gray-500">Pickup Time</p>
              </div>
              <p className="text-sm text-gray-900">{bookingData.pickup_time}</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs text-gray-500 mb-1">Customer</p>
            <p className="text-sm text-gray-900">
              {bookingData.firstName} {bookingData.surname}
            </p>
            <p className="text-sm text-gray-600">{bookingData.email}</p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            Price Summary
          </h3>

          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              Daily rate ({bookingData.number_of_days}{" "}
              {bookingData.number_of_days === 1 ? "day" : "days"})
            </span>
            <div className="text-gray-900 flex items-center">
              <TbCurrencyNaira size={18} />
              {bookingData.total_price.toFixed(2)}
            </div>
          </div>

          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between">
              <span className="text-base font-semibold text-gray-900">
                Total
              </span>
              <div className="flex text-base font-semibold text-gray-900 items-center">
                <TbCurrencyNaira size={18} />
                {bookingData.total_price.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-orange-900 mb-2">
            Booking as a Guest
          </h4>
          <p className="text-xs text-orange-800 leading-relaxed">
            Please note: Account holders have priority and may override guest
            bookings up to 48 hours before pickup. Create an account to secure
            your reservation and unlock member benefits.
          </p>
        </div>

        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="terms"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
            disabled={isLoading}
          />
          <label htmlFor="terms" className="text-sm text-gray-700">
            I have read and agree to the rental terms and conditions
          </label>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleConfirmReservation}
            disabled={isLoading}
            className="w-[100%] bg-gray-800 hover:bg-gray-900 text-white font-medium py-3 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? "Creating Reservation..." : "Confirm Reservation"}
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              Edit Details
            </button>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingSummary;
