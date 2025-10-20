"use client";
import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, AlertCircle, Clock } from "lucide-react";
import { BackToListing } from "../components/ui/BackToListing";
import ReservationFooter from "../components/reservation/ReservationFooter";
import ReservationHelpLine from "../components/reservation/ReservationHelpLine";
import NoReservations from "./NoReservation";
import { useReservations } from "../lib/reservations";
import { getCurrentUser } from "../lib/loginUser";
import { getGuestReservations } from "../lib/guestReservations";
import ConfirmedReservation from "../components/reservation/ConfirmReservations";

const ReservationsPage = () => {
  const [guestReservations, setGuestReservations] = useState([]);

  // Get current user
  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const isLoggedin = !!user;

  // Get logged-in user reservations
  const {
    reservations: userReservations,
    loading: userLoading,
    error: userError,
  } = useReservations();

  // Load guest reservations on mount and set up interval
  useEffect(() => {
    const loadGuestReservations = () => {
      const guests = getGuestReservations();
      setGuestReservations(guests);
    };

    loadGuestReservations();

    // Update every minute to refresh expiry times
    const interval = setInterval(loadGuestReservations, 60000);

    return () => clearInterval(interval);
  }, []);

  // Combine reservations
  const allReservations = isLoggedin
    ? Array.isArray(userReservations)
      ? userReservations
      : []
    : guestReservations;

  const loading = isLoggedin ? userLoading : false;
  const error = isLoggedin ? userError : null;

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-white">
        <div className="px-4 py-4 border-b border-gray-200">
          <BackToListing onClick={() => window.history.back()} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <p className="text-gray-500">Loading reservations...</p>
        </div>
        <ReservationHelpLine />
        <ReservationFooter />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen bg-white">
        <div className="px-4 py-4 border-b border-gray-200">
          <BackToListing onClick={() => window.history.back()} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold text-red-600">
              Error loading reservations
            </h2>
            <p className="text-gray-600">
              {error?.message || "Something went wrong"}
            </p>
          </div>
        </div>
        <ReservationHelpLine />
        <ReservationFooter />
      </div>
    );
  }

  if (allReservations.length === 0) {
    return (
      <div className="flex flex-col min-h-screen bg-white">
        <div className="px-4 py-4 border-b border-gray-200">
          <BackToListing onClick={() => window.history.back()} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <NoReservations />
        </div>
        <ReservationHelpLine />
        <ReservationFooter />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <div className="px-4 py-4 border-b border-gray-200">
        <BackToListing onClick={() => window.history.back()} />
      </div>

      <div className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              My Reservations
            </h1>
            {!isLoggedin && guestReservations.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
                <p className="text-xs text-yellow-700 font-medium">
                  Guest Mode - Reservations expire in 48 hours
                </p>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {allReservations.map((reservation) => (
              <ReservationCard key={reservation.id} reservation={reservation} />
            ))}
          </div>
        </div>
      </div>

      <ReservationHelpLine />
      <ReservationFooter />
    </div>
  );
};

const ReservationCard = ({ reservation }) => {
  const reservationType = reservation.reservation_type || "SOFT";

  if (reservationType === "SOFT") {
    return <SoftReservation reservation={reservation} />;
  } else if (reservationType === "FIRM" || reservationType === "CONFIRMED") {
    return <ConfirmedReservation reservation={reservation} />;
  } else if (reservationType === "COMPLETED") {
    return <CompletedReservation reservation={reservation} />;
  } else if (reservationType === "CANCELLED") {
    return <CancelledReservation reservation={reservation} />;
  }

  return <SoftReservation reservation={reservation} />;
};

const SoftReservation = ({ reservation }) => {
  const statusColor = reservation.is_expired
    ? "bg-red-50 border-red-200"
    : "bg-yellow-50 border-yellow-200";

  const badgeColor = reservation.is_expired
    ? "bg-red-50 text-red-600 border-red-200"
    : "bg-yellow-50 text-yellow-600 border-yellow-200";

  const badgeText = reservation.is_expired ? "Expired" : "Pending";

  return (
    <div
      className={`border rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow ${statusColor}`}
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-36 h-48 md:h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
            {reservation.car_make} {reservation.car_model}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-lg mb-0.5">
                {reservation.car_year} {reservation.car_make}{" "}
                {reservation.car_model}
              </h3>
              <p className="text-xs text-gray-500">
                Booking #{reservation.id}
                {reservation.is_guest && (
                  <span className="ml-2 text-yellow-600 font-medium">
                    (Guest)
                  </span>
                )}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-md text-xs font-semibold border self-start ${badgeColor}`}
            >
              {badgeText}
            </span>
          </div>

          {reservation.is_expired && (
            <div className="flex items-center gap-2 mb-3 p-2 bg-red-100 rounded text-red-700 text-xs">
              <AlertCircle className="w-4 h-4" />
              <span>This soft reservation has expired</span>
            </div>
          )}

          {!reservation.is_expired && reservation.time_remaining_formatted && (
            <div className="flex items-center gap-2 mb-3 p-2 bg-yellow-100 rounded text-yellow-700 text-xs">
              <Clock className="w-4 h-4" />
              <span>Expires in: {reservation.time_remaining_formatted}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4">
            <div>
              <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Pick-up</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                {new Date(reservation.start_date).toLocaleDateString()}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Drop-off</span>
              </div>
              <p className="text-sm font-semibold text-gray-900">
                {new Date(reservation.end_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gray-200 gap-3">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Total Price</p>
              <div>
                <span className="text-2xl font-bold text-gray-900">
                  ₦{reservation.total_price}
                </span>
                <span className="text-sm text-gray-500">
                  {" "}
                  ({reservation.total_days} days)
                </span>
              </div>
            </div>
            <button
              disabled={reservation.is_expired}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                reservation.is_expired
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-black hover:bg-gray-900 text-white"
              }`}
            >
              {reservation.is_expired
                ? "Reservation Expired"
                : "Confirm Booking"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CompletedReservation = ({ reservation }) => {
  return (
    <div className="border border-gray-300 rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow bg-gray-50">
      <div className="flex flex-col md:flex-row gap-4 opacity-75">
        <div className="w-full md:w-36 h-48 md:h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
            {reservation.car_make} {reservation.car_model}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-lg mb-0.5">
                {reservation.car_year} {reservation.car_make}{" "}
                {reservation.car_model}
              </h3>
              <p className="text-xs text-gray-500">Booking #{reservation.id}</p>
            </div>
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-gray-200 text-gray-700 border border-gray-400 self-start">
              Completed
            </span>
          </div>

          <p className="text-sm text-gray-600 mb-4">
            Completed on {new Date(reservation.created_at).toLocaleDateString()}
          </p>

          <button className="w-full sm:w-auto px-5 py-2.5 rounded-lg font-semibold text-sm bg-gray-600 hover:bg-gray-700 text-white transition-colors">
            Book Again
          </button>
        </div>
      </div>
    </div>
  );
};

const CancelledReservation = ({ reservation }) => {
  return (
    <div className="border border-red-200 rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow bg-red-50">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-36 h-48 md:h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
            {reservation.car_make} {reservation.car_model}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-lg mb-0.5">
                {reservation.car_year} {reservation.car_make}{" "}
                {reservation.car_model}
              </h3>
              <p className="text-xs text-gray-500">Booking #{reservation.id}</p>
            </div>
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-red-100 text-red-700 border border-red-300 self-start">
              Cancelled
            </span>
          </div>

          <p className="text-sm text-gray-600">
            {reservation.is_expired
              ? `Expired on ${new Date(
                  reservation.expires_at
                ).toLocaleDateString()}`
              : `Cancelled on ${new Date(
                  reservation.created_at
                ).toLocaleDateString()}`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReservationsPage;
