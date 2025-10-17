"use client";
import React, { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  X,
  CheckSquare,
} from "lucide-react";
import Modal from "../ui/Modal";
import Image from "next/image";

const PaymentSummary = ({ booking }) => {
  const [openModal, setOpenModal] = useState(true);
  //fake data
  const {
    name = "John Doe",
    email = "john.doe@example.com",
    car = {
      name: "Honda Civic",
      type: "Compact",
      image: "/camry.png",
    },
    pickupDate = "October 15, 2025",
    returnDate = "October 25, 2025",
    pickupTime = "10:00 AM",
    location = "Ikeja",
    dailyRate = 45,
    taxes = 12,
  } = booking || {};

  const totalAmount = dailyRate + taxes;

  return (
    <div className="z-100">
      <Modal isOpen={openModal}>
        <div className="max-w-lg mx-auto bg-white p-6 rounded-2xl shadow-md font-inter">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2">
                <CheckSquare className="text-[#00A63E]" />
                <h2 className="font-semibold text-lg">Complete Your Payment</h2>
              </div>

              <p className="text-sm text-gray-500">
                Review your booking details and complete payment
              </p>
            </div>
            <X
              className="text-gray-400 cursor-pointer"
              size={18}
              onClick={() => {
                setOpenModal(false);
              }}
            />
          </div>

          {/* Account Information */}
          <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-100">
            <h3 className="font-semibold mb-2 text-sm">Account Information</h3>
            <div className="text-sm text-gray-700 space-y-1">
              <p>
                <span className="text-gray-500">Name:</span> {name}
              </p>
              <p>
                <span className="text-gray-500">Email:</span> {email}
              </p>
            </div>
          </div>

          {/* Booking Summary */}
          <h3 className="font-semibold text-sm mb-2">Booking Summary</h3>
          <div className="flex items-center gap-3 mb-4">
            <Image
              src={car.image}
              alt={car.name}
              height={150}
              width={150}
              className="object-cover rounded-md"
            />
            <div>
              <p className="font-semibold">{car.name}</p>
              <p className="text-gray-500 text-sm">{car.type}</p>
            </div>
          </div>

          {/* Details */}
          <div className="payment-details space-y-3 text-sm text-gray-700 mb-4">
            <div className="flex justify-between">
              <p className="flex items-center gap-2">
                <Calendar size={16} />
                Pick-up:
              </p>
              <span>{pickupDate}</span>
            </div>
            <div className="flex justify-between">
              <p className="flex items-center gap-2">
                <Calendar size={16} />
                Return Date:
              </p>
              <span>{returnDate}</span>
            </div>
            <div className="flex justify-between">
              <p className="flex items-center gap-2">
                <Clock size={16} />
                Pickup Time:
              </p>
              <span>{pickupTime}</span>
            </div>
            <div className="flex justify-between">
              <p className="flex items-center gap-2">
                <MapPin size={16} />
                Location:
              </p>
              <span>{location}</span>
            </div>
          </div>

          {/* Price */}
          <div className="price border-t border-gray-100 pt-3 mb-4 text-sm">
            <div className="flex justify-between mb-2">
              <p>Daily rate (1 day)</p>
              <span>${dailyRate}</span>
            </div>
            <div className="flex justify-between mb-1">
              <p>Taxes & fees</p>
              <span>${taxes}</span>
            </div>
            <div className="flex justify-between border-t text-[17px] border-black/10 mb-2 font-bold text-gray-800 items-center">
              <p className="mt-2">Total Amount</p>
              <span className="text-green-600 mt-2">${totalAmount}</span>
            </div>
          </div>

          {/* Pay Button */}
          <button className="w-full flex items-center justify-center gap-2 bg-green-600 cursor-pointer text-white font-medium py-2.5 rounded-lg">
            <CreditCard size={18} />
            Pay with Paystack
          </button>

          {/* Footer note */}
          <p className="text-xs text-gray-500 mt-3 text-center">
            Your payment is secure and encrypted. Free cancellation until 24
            hours before pickup.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default PaymentSummary;
