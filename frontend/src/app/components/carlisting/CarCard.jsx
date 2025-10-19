import { FaStar } from "react-icons/fa";
import { GoPeople } from "react-icons/go";
import { IoSettingsOutline } from "react-icons/io5";
import { PiGasPump } from "react-icons/pi";
import { CiLocationOn } from "react-icons/ci";
import { TbCurrencyNaira } from "react-icons/tb";
import Image from "next/image";

export const CarCard = ({
  id,
  name,
  make,
  model,
  rating,
  car_type,
  seats,
  fuel_type,
  transmission,
  city,
  price_per_day,
  primary_photo,
  onBookClick,
}) => {
  function capitalize(word) {
    return word.charAt(0) + word.slice(1).toLowerCase();
  }

  return (
    <div className="border rounded-xl border-[#0000001A] hover:shadow-lg hover:shadow-[#0000001A] cursor-pointer transition-shadow duration-300">
      <div>
        <Image
          src={primary_photo || "/camry.png"}
          alt={`${make} ${model}`}
          width={400}
          height={200}
          className="w-full h-40 object-cover rounded-t-xl"
        />
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-1">
          <h2 className="font-semibold text-[#0A0A0A] text-xl inline-flex gap-1">
            {make}
            <span>{model}</span>
          </h2>
          <div className="flex gap-1 items-center">
            <FaStar fill="#FDC700" size={16} />
            <p>{rating}</p>
          </div>
        </div>

        <p className="text-[#717182] font-normal text-sm mb-3 ">
          {capitalize(car_type)}
        </p>

        <div className="flex gap-4 mb-3">
          <div className="flex gap-1 items-baseline">
            <GoPeople fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm ">
              {seats} <span>seat</span>
            </p>
          </div>
          <div className="flex gap-1 items-stretch">
            <PiGasPump fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm ">
              {capitalize(fuel_type)}
            </p>
          </div>
          <div className="flex gap-1 items-center">
            <IoSettingsOutline fill="#717182" size={16} />
            <p className="text-[#717182] font-normal text-sm capitalize">
              {capitalize(transmission)}
            </p>
          </div>
        </div>

        <div className="flex gap-1 items-center mb-4">
          <CiLocationOn fill="#717182" size={16} />
          <p className="text-[#717182] font-normal text-sm ">{city}</p>
        </div>

        <div className="flex justify-between items-center">
          <p className="font-bold text-2xl flex items-center">
            <TbCurrencyNaira size={24} />
            {Number(price_per_day).toLocaleString()}/day
          </p>
          <button
            onClick={() => onBookClick(id)}
            className="bg-[#030213] cursor-pointer px-3 py-1 rounded-md text-white font-medium text-sm"
          >
            Book
          </button>
        </div>
      </div>
    </div>
  );
};
