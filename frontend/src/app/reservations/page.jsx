"use client";
import React from "react";
import { BackToListing } from "../components/ui/BackToListing";
import ReservationFooter from "../components/reservation/ReservationFooter";
import ReservationHelpLine from "../components/reservation/ReservationHelpLine";
import NoReservations from "./NoReservation";
import { useReservations } from "../lib/reservations";

const ReservationsPage = () => {
  const { reservations, loading, error } = useReservations();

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

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <div className="px-4 py-4 border-b border-gray-200">
        <BackToListing onClick={() => window.history.back()} />
      </div>
      <div className="flex-1 flex flex-col items-center">
        {reservations.length === 0 ? (
          <NoReservations />
        ) : (
          <div className="w-full max-w-2xl p-4 space-y-4">
            <h1 className="text-2xl font-semibold text-gray-800">
              Your Reservations
            </h1>
            <div className="space-y-3">
              {reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {reservation.title || "Reservation"}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {reservation.date || "Date not specified"}
                      </p>
                      {reservation.status && (
                        <span
                          className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${
                            reservation.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : reservation.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {reservation.status}
                        </span>
                      )}
                    </div>
                    <p className="text-lg font-semibold text-gray-800">
                      {reservation.price || "N/A"}
                    </p>
                  </div>
                  {reservation.description && (
                    <p className="text-sm text-gray-600 mt-3">
                      {reservation.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <ReservationHelpLine />
      <ReservationFooter />
    </div>
  );
};

export default ReservationsPage;
