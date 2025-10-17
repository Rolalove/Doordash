"use client";
import { FaMapMarkerAlt } from "react-icons/fa";
import { Select } from "@headlessui/react";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Hero() {
  const pickup_location = [
    "Eti-Osa",
    "Yaba",
    "Oshodi/Isolo",
    "Lagos Island",
    "Ojo",
    "Ikeja",
    "Surulere",
    "Epe",
    "Ibeju Lekki",
    "Ikorodu",
  ];
  const car_type = [
    "Sedan",
    "SUV",
    "Sports",
    "Compact",
    "Electric",
    "Convertible",
  ];
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const [formData, setFormData] = useState({
    carType: "",
    location: "",
    // date: "",
    // time: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    // Store search filters in sessionStorage
    const searchFilters = {
      carType: formData.carType,
      location: formData.location,
      // date: formData.date,
      // time: formData.time,
      timestamp: Date.now(), // to track when search was made
    };

    sessionStorage.setItem("carSearchFilters", JSON.stringify(searchFilters));
    // Dispatch custom event to notify AvailableCars component
    window.dispatchEvent(new Event("carSearchUpdated"));

    // Scroll to the available cars section
    const availableCarsSection = document.getElementById("available-cars");
    if (availableCarsSection) {
      availableCarsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };
  return (
    <section className="relative bg-[url('/img/hero-img.jpg')] bg-cover bg-center bg-no-repeat min-h-[600px] flex items-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative container mx-auto px-6 py-5 flex flex-col gap-10 lg:flex-row lg:justify-between items-center">
        {/* Left content */}
        <div className="text-white space-y-6">
          <div className="flex items-center space-x-2 text-sm text-gray-200">
            <img
              src="/icons/location.svg"
              alt="location icon"
              className="inline"
            />
            <span>Lagos, NG</span>
          </div>

          <h1 className="text-5xl font-bold leading-tight md:w-md">
            Your Perfect Ride Awaits
          </h1>

          <p className="text-lg text-gray-200 max-w-lg">
            Find your AutoMate with our seamless car rental experience. From
            compact cars to luxury SUVs.
          </p>

          {/* Reviews with Example avatars */}
          <div className="flex flex-col items-start gap-3 md:flex-row md:items-center">
            <Image
              src="/img/Avatar Stack.png"
              width={110}
              height={110}
              alt="reviews"
            />
            <p className="flex gap-1 items-center text-[#FF8904] font-semibold">
              <img src="/icons/star.svg" alt="star icon" /> 4.95
              <span className="ml-2 text-gray-400 text-sm font-normal">
                Trusted by 1000+ customers.
              </span>
            </p>
          </div>
        </div>

        {/* Right content: form */}
        <form
          onSubmit={handleSubmit}
          className="bg-gray-100 rounded-2xl shadow-lg p-6 space-y-4 w-full max-w-md text-black"
        >
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#717182]">
              ●
            </span>
            <Select
              name="carType"
              aria-label="Project status"
              defaultValue={`Select car type e.g SUV` || formData.carType}
              onChange={(e) =>
                setFormData({ ...formData, carType: e.target.value })
              }
              className="w-full pl-8 pr-4 py-3 rounded-lg text-gray-500 focus:outline-gray-400 bg-[#F9FAFB] focus:ring-2 focus:ring-gray-400 appearance-none"
            >
              <option disabled={true} className="text-gray-400">
                Select car type e.g SUV
              </option>
              {car_type.map((car) => (
                <option key={car} value={car}>
                  {car}
                </option>
              ))}
            </Select>
          </div>
          <div className="relative mt-3">
            <FaMapMarkerAlt
              className="absolute left-3 top-1/2 -translate-y-1/2"
              size={12}
              color="#717182"
            />
            <Select
              name="location"
              defaultValue={`Pickup Location` || formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              aria-label="Pickup Location"
              className="w-full pl-8 pr-4 py-3 rounded-lg text-gray-500 focus:outline-gray-400 bg-[#F9FAFB] focus:ring-2 focus:ring-gray-400 appearance-none"
            >
              <option disabled={true} className="text-gray-400">
                Pickup Location
              </option>
              {pickup_location.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </Select>
          </div>
          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4 text-black">
            <div className="flex flex-col">
              <label htmlFor="date" className="text-gray-500 text-sm mb-1">
                Date
              </label>
              <input
                type="date"
                name="date"
                className="w-full rounded-lg p-3 text-sm bg-[#F9FAFB] text-black appearance-none"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="time" className="text-gray-500 text-sm mb-1">
                Time
              </label>
              <input
                type="time"
                name="time"
                className="w-full rounded-lg p-3 text-sm bg-[#F9FAFB] text-black appearance-none"
              />
            </div>
          </div>
          {/* Button */}
          <button
            type="submit"
            onClick={console.log("button clicked")}
            className="w-full bg-black text-white rounded-lg py-3 font-light cursor-pointer"
          >
            See cars
          </button>
          <p className="text-sm text-center text-blue-600 mt-2">
            Log in to see your recent activity
          </p>
        </form>
      </div>
    </section>
  );
}
