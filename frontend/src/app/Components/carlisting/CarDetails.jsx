"use client";
import { CiLocationOn } from "react-icons/ci";
import { useQuery } from "@tanstack/react-query";
import { FaStar } from "react-icons/fa";
import { CarTag } from "../CarTag";
import CarGallery from "../CarGallery";
import { TabList } from "../TabList";
const fakeCars = [
  {
    id: 1,
    name: "Toyota Camry",
    rating: 4.8,
    review: 120,
    brand: "Toyota",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "New York, NY",
    pricePerDay: 50,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 2,
    name: "Honda Accord",
    rating: 4.7,
    review: 98,
    brand: "Honda",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "Los Angeles, CA",
    pricePerDay: 55,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 3,
    name: "Ford Mustang",
    rating: 4.6,
    review: 110,
    brand: "Ford",
    carType: "sports",
    carSeat: 4,
    flexFuel: "Gasoline",
    setting: "Manual",
    location: "Chicago, IL",
    pricePerDay: 80,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 4,
    name: "Chevrolet Camaro",
    rating: 4.5,
    review: 85,
    brand: "Chevrolet",
    carType: "sports",
    carSeat: 4,
    flexFuel: "Gasoline",
    setting: "Manual",
    location: "Houston, TX",
    pricePerDay: 75,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 5,
    name: "Nissan Altima",
    rating: 4.4,
    review: 90,
    brand: "Nissan",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "Miami, FL",
    pricePerDay: 52,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 6,
    name: "BMW 3 Series",
    rating: 4.9,
    review: 130,
    brand: "BMW",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "San Francisco, CA",
    pricePerDay: 70,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 7,
    name: "Audi A4",
    rating: 4.5,
    review: 95,
    brand: "Audi",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "Seattle, WA",
    pricePerDay: 65,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
  {
    id: 8,
    name: "Mercedes-Benz C-Class",
    rating: 4.8,
    review: 115,
    brand: "Mercedes-Benz",
    carType: "sedan",
    carSeat: 5,
    flexFuel: "Gasoline",
    setting: "Automatic",
    location: "Boston, MA",
    pricePerDay: 72,
    imageUrl: "/camry.png",
    carImages: ["/camry.png", "/camry1.png", "/camry2.jpg", "/camry3.png"],
  },
];

async function fetchCar(id) {
  return fakeCars.find((c) => c.id === Number(id));
}

export default function CarDetails({ id }) {
  const { data: car, isLoading } = useQuery({
    queryKey: ["car", id],
    queryFn: () => fetchCar(Number(id)),
  });

  if (isLoading) return <p>Loading car...</p>;
  if (!car) return <h1>Car not found</h1>;

  return (
    <div className=" space-y-6">
      <div>
        <h1 className="text-3xl text-[#0A0A0A] font-normal mb-1">{car.name}</h1>
        <div className="flex gap-3 items-center mb-3">
          <div className="flex gap-1 items-center">
            <FaStar fill="#FDC700" size={16} />
            <p>{car.rating}</p>
            <p>({car.review} reviews)</p>
          </div>
          <div className="flex gap-1 items-center ">
            <CiLocationOn fill="#717182" size={16} />
            <p>{car.location}</p>
          </div>
        </div>
        <CarGallery images={car.carImages} />
        <div className="mt-4 mb-4">
          <CarTag
            seat={car.carSeat}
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
