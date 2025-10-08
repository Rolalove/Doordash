import { FaStar } from "react-icons/fa";
import { GoPeople } from "react-icons/go";
import { IoSettingsOutline } from "react-icons/io5";
import { PiGasPump } from "react-icons/pi";
import { CiLocationOn } from "react-icons/ci";

export const CarCard = ({
  id,
  name,
  rating,
  carType,
  carSeat,
  flexFuel,
  setting,
  location,
  pricePerDay,
  imageUrl,
  onBookClick,
}) => {
  return (
    <div className="border rounded-xl border-[#0000001A] hover:shadow-lg hover:shadow-[#0000001A] cursor-pointer transition-shadow duration-300">
      <div>
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-40 object-cover rounded-t-xl"
        />
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-1">
          <h2 className="font-semibold text-[#0A0A0A] text-xl">{name}</h2>
          <div className="flex gap-1 items-center">
            <FaStar fill="#FDC700" size={16} />
            <p>{rating}</p>
          </div>
        </div>

        <p className="text-[#717182] font-normal text-sm mb-3 capitalize">
          {carType}
        </p>

        <div className="flex gap-4 mb-3">
          <div className="flex gap-1 items-center">
            <GoPeople fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm ">{carSeat} </p>
          </div>
          <div className="flex gap-1 items-center">
            <PiGasPump fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm ">{flexFuel}</p>
          </div>
          <div className="flex gap-1 items-center">
            <IoSettingsOutline fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm ">{setting}</p>
          </div>
        </div>

        <div className="flex gap-1 items-center mb-4">
          <CiLocationOn fill="#717182" size={16} />
          <p className="text-[#717182] font-normal text-sm ">{location}</p>
        </div>

        <div className="flex justify-between items-center">
          <p className="font-bold text-2xl">${pricePerDay}/day</p>
          <button
            onClick={() => onBookClick(id)}
            className="bg-[#030213] px-3 py-1 rounded-md text-white font-medium text-sm"
          >
            Book
          </button>
        </div>
      </div>
    </div>
  );
};
