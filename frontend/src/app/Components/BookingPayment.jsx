"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCar } from "@/app/lib/cars";
import { Popover } from "@headlessui/react";
import { format } from "date-fns";
import Calendar from "./ui/Calendar";
import CompleteReservation from "./CompleteReservation";
import BookingSummary from "./BookingSummmary";
import SoftReserveModal from "./modals/softreserve.modal";
import Modal from "./ui/Modal";
const BookingPayment = ({ id }) => {
  const [pickupDate, setPickupDate] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [pickupLocation, setPickupLocation] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [showCompleteReservation, setShowCompleteReservation] = useState(false);
  const [showBookingSummary, setShowBookingSummary] = useState(false);
  const [showSoftReserveModal, setShowSoftReserveModal] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [reservationResponse, setReservationResponse] = useState(null);

  const {
    data: car,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["car", id],
    queryFn: () => getCar(id),
  });

  if (isLoading) {
    return (
      <div className="border border-[#E5E5E5] rounded-xl p-6 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-[#E5E5E5] rounded-xl p-6 flex items-center justify-center">
        <p>Error loading car details</p>
      </div>
    );
  }

  if (!car) return null;

  const pricePerDay = car.price_per_day || car.price || 0;

  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 1;
    const diffTime = Math.abs(returnDate - pickupDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const numberOfDays = calculateDays();
  const totalPrice = pricePerDay * numberOfDays;

  const handleBooking = () => {
    // Validate required fields
    if (!pickupDate || !returnDate || !pickupLocation || !pickupTime) {
      alert("Please fill in all booking details");
      return;
    }

    const data = {
      car_id: id,
      car_name: `${car.make} ${car.model}`,
      start_date: format(pickupDate, "yyyy-MM-dd"),
      end_date: format(returnDate, "yyyy-MM-dd"),
      pickup_location: pickupLocation,
      pickup_time: pickupTime,
      total_price: totalPrice,
      number_of_days: numberOfDays,
      price_per_day: pricePerDay,
    };

    setBookingData(data);
    setShowCompleteReservation(true);
  };

  const handleCloseCompleteReservation = () => {
    setShowCompleteReservation(false);
  };

  const handleCompleteReservationSubmit = (userData) => {
    const updatedBookingData = {
      ...bookingData,
      ...userData,
    };
    setBookingData(updatedBookingData);
    setShowCompleteReservation(false);
    setShowBookingSummary(true);
  };

  const handleCloseBookingSummary = () => {
    setShowBookingSummary(false);
  };

  const handleConfirmReservation = (response) => {
    setReservationResponse(response);
    setShowBookingSummary(false);
    setShowSoftReserveModal(true);
  };

  const handleCloseSoftReserveModal = () => {
    setShowSoftReserveModal(false);
    setPickupDate(null);
    setReturnDate(null);
    setPickupLocation("");
    setPickupTime("");
    setBookingData(null);
    setReservationResponse(null);
  };

  return (
    <>
      <div className="border border-[#E5E5E5] rounded-xl flex items-center justify-center">
        <div className="w-full ">
          <div className="p-6 pb-4">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-gray-900">
                ${pricePerDay}
              </span>
              <span className="text-gray-400 text-sm">/day</span>
        <div className="px-6 pb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Pickup Location
            </label>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="pickup location"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          </div>

          <div className="px-6 pb-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pickup Location
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="Enter location"
                  type="date"
                  placeholder=""
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Date
                </label>
                <Popover className="relative">
                  {({ close }) => (
                    <>
                      <Popover.Button className="w-full">
                        <div className="relative">
                          <svg
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"
                            ></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                          <input
                            type="text"
                            value={
                              pickupDate
                                ? format(pickupDate, "MMM dd, yyyy")
                                : ""
                            }
                            placeholder="Select date"
                            readOnly
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer"
                          />
                        </div>
                      </Popover.Button>
                      <Popover.Panel className="absolute z-10 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
                        <Calendar
                          selectedDate={pickupDate}
                          onSelectDate={(date) => {
                            setPickupDate(date);
                            close();
                          }}
                          minDate={new Date()}
                        />
                      </Popover.Panel>
                    </>
                  )}
                </Popover>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Return Date
                </label>
                <Popover className="relative">
                  {({ close }) => (
                    <>
                      <Popover.Button className="w-full">
                        <div className="relative">
                          <svg
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"
                            ></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                          <input
                            type="text"
                            value={
                              returnDate
                                ? format(returnDate, "MMM dd, yyyy")
                                : ""
                            }
                            placeholder="Select date"
                            readOnly
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer"
                          />
                        </div>
                      </Popover.Button>
                      <Popover.Panel className="absolute z-10 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
                        <Calendar
                          selectedDate={returnDate}
                          onSelectDate={(date) => {
                            setReturnDate(date);
                            close();
                          }}
                          minDate={pickupDate || new Date()}
                        />
                      </Popover.Panel>
                    </>
                  )}
                </Popover>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pickup Time
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <input
                  type="time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  type="date"
                  placeholder=""
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  Daily rate ({numberOfDays}{" "}
                  {numberOfDays === 1 ? "day" : "days"})
                </span>
                <span className="font-medium text-gray-900">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="font-bold text-lg text-gray-900">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Time
            </label>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <input
                type="time"
                placeholder=""
                className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-lg text-sm border-0 focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleBooking}
                className="w-full bg-gray-900 hover:bg-black text-white font-medium py-3.5 rounded-lg transition-colors text-sm"
              >
                Book Now
              </button>
              <p className="text-center text-xs text-gray-400">
                You won't be charged yet
              </p>
            </div>
          </div>
        </div>
      </div>

      {showCompleteReservation && (
        <Modal>
          <CompleteReservation
            bookingData={bookingData}
            onClose={handleCloseCompleteReservation}
            onSubmit={handleCompleteReservationSubmit}
          />
        </Modal>
      )}

      {showBookingSummary && (
        <Modal>
          <BookingSummary
            bookingData={bookingData}
            onClose={handleCloseBookingSummary}
            onConfirm={handleConfirmReservation}
          />
        </Modal>
      )}

      {/* Soft Reserve Modal */}
      {showSoftReserveModal && (
        <Modal>
          <SoftReserveModal
            bookingData={bookingData}
            reservationResponse={reservationResponse}
            onClose={handleCloseSoftReserveModal}
          />
        </Modal>
      )}
    </>
  );
};

export default BookingPayment;
