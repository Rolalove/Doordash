import {} from "lucide-react";
import { Calendar, Clock, MapPin } from "lucide-react";
import { TbCurrencyNaira } from "react-icons/tb";
const ConfirmedReservation = ({ reservation }) => {
  const carImageUrl = "img/reservation.jpg";
  return (
    <div className="border border-[#0000001A] rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow ">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-36 h-48 md:h-28 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
          {carImageUrl ? (
            <img
              src={carImageUrl}
              alt="Mercedes GLC"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
              Add Car Image Above ↑
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
            <div>
              <h3 className="font-normal text-[#0A0A0A] text-base mb-0.5">
                {reservation.car_make} {reservation.car_model}
              </h3>
              <p className="text-sm text-gray-500">
                {reservation.car_model} Booking #{reservation.id}
              </p>
            </div>
            <span className="px-3 py-1 rounded-md text-xs font-semibold bg-[#DCFCE7] text-[#016630] border border-[#00000000] self-start">
              confirmed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4">
            <div>
              <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Pick-up</span>
              </div>
              <div className="ml-5">
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  {new Date(reservation.start_date).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }
                  )}
                </p>
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-xs">2:00 PM</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-600 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="text-xs">Airport Terminal 2</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-gray-500 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <span className="text-xs font-medium">Drop-off</span>
              </div>
              <div className="ml-5">
                <p className="text-sm font-semibold text-gray-900 mb-1">
                  {new Date(reservation.end_date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-xs">11:00 AM</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-600 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="text-xs">Airport Terminal 2</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-gray-100 gap-3">
            <div>
              <p className="text-sm text-[#717182] mb-0.5">Total Price</p>
              <div className="flex items-baseline-last">
                <span className="text-2xl font-medium text-[#0A0A0A] flex">
                  <TbCurrencyNaira size={30} /> {reservation.total_price}
                </span>
                <span className="text-sm text-gray-500">
                  {" "}
                  ({reservation.total_days} days)
                </span>
              </div>
            </div>
            <button className="w-full sm:w-auto px-5 py-2.5 rounded-lg font-semibold text-sm bg-black hover:bg-gray-900 text-white transition-colors">
              Confirm Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ConfirmedReservation;
