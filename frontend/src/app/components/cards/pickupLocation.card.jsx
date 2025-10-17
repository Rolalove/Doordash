"use client";
import { FaMapMarkerAlt } from "react-icons/fa";
import { useEffect, useRef } from "react";

const PickupLocation = () => {
  const pickupData = {
    name: "Silicon Valley AutoMate Location",
    address: "123 Main Street, Silicon Valley, CA 90210",
    hours: "Open 24/7",
    instructions: [
      "Arrive 15 minutes before your scheduled pickup time",
      "Bring your driver's license and credit card",
      "Look for the AutoMate desk in the main lobby",
      "Customer parking is available in the adjacent structure",
    ],
  };

  return (
    <div className="bg-white rounded-md max-w-3xl p-6 shadow-sm border border-gray-100">
      {/* Header */}
      <h2 className="text-lg font-medium mb-4 text-black">Pickup Location</h2>

      {/* Location Info */}
      <div className="flex gap-3 items-start mb-4">
        <FaMapMarkerAlt className="text-red-500 text-xl mt-1" />
        <div>
          <p className="font-semibold text-black">{pickupData.name}</p>
          <p className="text-gray-600 text-sm">{pickupData.address}</p>
          <p className="text-gray-400 text-sm">{pickupData.hours}</p>
        </div>
      </div>

      {/* Map Section */}
      <div>
        <iframe
          className="w-full h-64 bg-gray-100 flex items-center justify-center text-gray-500 rounded-xl mb-4"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.895219716438!2d3.362819374805993!3d6.534915393457865!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b8db09f0d4aa9%3A0xa92ca6ef71519e5b!2s9%20Bode%20Thomas%20St%2C%20Onipanu%2C%20Lagos%20102215%2C%20Lagos!5e0!3m2!1sen!2sng!4v1760639735467!5m2!1sen!2sng"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>

      {/* Pickup Instructions */}
      <div className="bg-blue-50 rounded-xl p-4">
        <h3 className="text-blue-900 font-medium mb-2">Pickup Instructions</h3>
        <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
          {pickupData.instructions.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default PickupLocation;
