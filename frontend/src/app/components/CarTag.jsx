import { CiLocationOn } from "react-icons/ci";
import { GoPeople } from "react-icons/go";
import { PiGasPump } from "react-icons/pi";
import { IoSettingsOutline } from "react-icons/io5";
export const CarTag = ({ seat, transmission, flexFuel, location }) => {
  return (
    <div>
      <div className="grid grid-cols-2 gap-4  lg:flex border border-[#0000001A] justify-between rounded-xl p-6">
        <div className="flex items-center gap-2">
          <div className="bg-[#ECECF0] px-2 py-2 rounded-xl">
            <GoPeople fill="#0A0A0A" size={20} />
          </div>

          <div className="flex flex-col">
            <span className="text-sm text-[#717182]">Seats</span>
            <span className="text-base text-[#0A0A0A]">{seat} people</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[#ECECF0] px-2 py-2 rounded-xl">
            <IoSettingsOutline fill="#0A0A0A" size={20} />
          </div>

          <div className="flex flex-col">
            <span className="text-sm text-[#717182]">Transmission</span>
            <span className="text-base text-[#0A0A0A]">{transmission}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#ECECF0] px-2 py-2 rounded-xl">
            <PiGasPump fill="#0A0A0A" size={20} />
          </div>

          <div className="flex flex-col">
            <span className="text-sm text-[#717182]">Fuel Type</span>
            <span className="text-base text-[#0A0A0A]">{flexFuel}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-[#ECECF0] px-2 py-2 rounded-xl">
            <CiLocationOn fill="#0A0A0A" size={20} />
          </div>

          <div className="flex flex-col">
            <span className="text-sm text-[#717182]">Location</span>
            <span className="text-base text-[#0A0A0A]">{location}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
