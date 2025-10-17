"use client";
import { CiLocationOn } from "react-icons/ci";
import { useQuery } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa";
import { CarTag } from "../CarTag";
import CarGallery from "../CarGallery";
import { TabList } from "../TabList";
import { getCar } from "@/app/lib/cars";
export default function CarDetails({ id }) {
  const {
    data: car,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["car", id],
    queryFn: () => getCar(id),
  });

  if (isLoading) return <p>Loading car...</p>;
  if (error) return <h1>Error: {error.message}</h1>;
  if (!car) return <h1>Car not found</h1>;

  return (
    <div className=" space-y-6">
      <div>
        <h1 className="text-3xl text-[#0A0A0A] font-normal mb-1">
          {car.make}
          <span>{car.model}</span>
        </h1>
        <div className="flex gap-3 items-center mb-3">
          <div className="flex gap-1 items-center">
            <FaStar fill="#FDC700" size={16} />
            <p>{car.rating}</p>
            <p>({car.review} reviews)</p>
          </div>
          <div className="flex gap-1 items-center ">
            <CiLocationOn fill="#717182" size={16} />
            <p>{car.city}</p>
          </div>
        </div>
        <CarGallery
          images={
            car.photos?.map((photo) => photo.image) || [
              "/camry.png",
              "/camry2.jpg",
              "/camry3.png",
              "/camry1.png",
            ]
          }
        />
        <div className="mt-4 mb-4">
          <CarTag
            seat={car.Seat}
            transmission={car.setting}
            flexFuel={car.flexFuel}
            location={car.location}
          />
        </div>
        <div>
          <TabList />
        </div>
      </div>
    </div>
  );
}
