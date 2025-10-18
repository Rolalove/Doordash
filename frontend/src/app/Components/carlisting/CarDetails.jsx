"use client";
import { CiLocationOn } from "react-icons/ci";
import { useQuery } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa";
import { CarTag } from "../CarTag";
import CarGallery from "../CarGallery";
import { TabList } from "../TabList";
import { getCar } from "@/app/lib/cars";
import { CarDetailsSkeleton } from "../skeleton/CarDetailsSkeleton";

export default function CarDetails({ id }) {
  const {
    data: car,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["car", id],
    queryFn: () => getCar(id),
  });

  function capitalize(word) {
    return word.charAt(0) + word.slice(1).toLowerCase();
  }

  if (isLoading) return <CarDetailsSkeleton />;

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-red-600 mb-2">
            Error Loading Car
          </h1>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            Car Not Found
          </h1>
          <p className="text-gray-600">
            The car you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl text-[#0A0A0A] font-normal mb-1">
          {car.make} <span>{car.model}</span>
        </h1>
        <div className="flex gap-3 items-center mb-3">
          <div className="flex gap-1 items-center">
            <FaStar fill="#FDC700" size={16} />
            <p>{car.rating}</p>
            <p>({car.review} reviews)</p>
          </div>
          <div className="flex gap-1 items-center">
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
            seat={car.seats}
            transmission={capitalize(car.transmission)}
            flexFuel={capitalize(car.fuel_type)}
            location={car.location}
          />
        </div>
        <div className="mb-6">
          <TabList />
        </div>
      </div>
    </div>
  );
}
