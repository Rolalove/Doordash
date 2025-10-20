"use client";
import { useState } from "react";
import { TbCurrencyNaira } from "react-icons/tb";
import AuthModalWrapper from "./modals/authModal"; // adjust path

const CompleteReservation = ({ bookingData, onClose, onSubmit }) => {
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [subscribe, setSubscribe] = useState(true);

  const handleSoftReservation = () => {
    if (!firstName || !surname || !email) {
      alert("Please fill in all required fields");
      return;
    }

    const userData = {
      firstName,
      surname,
      email,
      subscribe,
      isGuest: true,
    };

    onSubmit(userData);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-6 pb-4">
        <h2 className="text-xl font-semibold text-[#0A0A0A]">
          Complete Your Reservation
        </h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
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

      <div className="px-6 pb-6 space-y-5">
        {/* Booking summary */}
        <div className="bg-[#ECECF0] rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#717182] mb-1">Booking</p>
              <p className="text-base font-medium text-[#0A0A0A]">
                {bookingData?.car_name || "Car"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-[#717182] mb-1">Total</p>
              <p className="text-xl font-semibold text-[#0A0A0A] flex items-center">
                <TbCurrencyNaira size={22} />
                {bookingData?.total_price?.toFixed(2) || "0.00"}
              </p>
            </div>
          </div>
        </div>

        {/* User information */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">
            Your Information
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs text-gray-700 mb-1.5">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Santa"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-700 mb-1.5">
                Surname
              </label>
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="Cruz"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello.Santa@gmail.com"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            />
          </div>
        </div>

        <div className="flex items-start gap-2">
          <input
            type="checkbox"
            id="subscribe"
            checked={subscribe}
            onChange={(e) => setSubscribe(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-900"
          />
          <label htmlFor="subscribe" className="text-xs text-gray-700">
            Subscribe to special offers and updates from AutoMate
          </label>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {/* Signup/Login modal */}
          <AuthModalWrapper
            className="w-full"
            defaultMode="signup"
            redirectTo={`/payment?car=${bookingData.id}`}
          >
            <span className="block bg-gray-900 hover:bg-black text-white font-medium py-3 rounded-lg transition-colors text-sm text-center">
              Create Account
            </span>
          </AuthModalWrapper>

          {/* Soft reservation */}
          <button
            onClick={handleSoftReservation}
            className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-3 rounded-lg transition-colors text-sm"
          >
            Create Soft Reservation
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompleteReservation;
