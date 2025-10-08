"use client";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FilterBar } from "../FilterBar";
import { CarCard } from "./CarCard";
import { Pagination } from "./Pagination";

const fetchCars = async () => {
  return new Promise((resolve) =>
    setTimeout(() => {
      resolve([
        {
          id: 1,
          name: "Toyota Camry",
          rating: 4.8,
          brand: "Toyota",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "New York, NY",
          pricePerDay: 50,
          imageUrl: "/camry.png",
        },
        {
          id: 2,
          name: "Honda Accord",
          rating: 4.7,
          brand: "Honda",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Los Angeles, CA",
          pricePerDay: 55,
          imageUrl: "/camry.png",
        },
        {
          id: 3,
          name: "Ford Mustang",
          rating: 4.6,
          brand: "Ford",
          carType: "sports",
          carSeat: 4,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Chicago, IL",
          pricePerDay: 80,
          imageUrl: "/camry.png",
        },
        {
          id: 4,
          name: "Chevrolet Camaro",
          rating: 4.5,
          brand: "Chevrolet",
          carType: "sports",
          carSeat: 4,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Houston, TX",
          pricePerDay: 75,
          imageUrl: "/camry.png",
        },
        {
          id: 5,
          name: "Nissan Altima",
          rating: 4.4,
          brand: "Nissan",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Miami, FL",
          pricePerDay: 52,
          imageUrl: "/camry.png",
        },
        {
          id: 6,
          name: "BMW 3 Series",
          rating: 4.9,
          brand: "BMW",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "San Francisco, CA",
          pricePerDay: 70,
          imageUrl: "/camry.png",
        },
        {
          id: 7,
          name: "Audi A4",
          rating: 4.5,
          brand: "Audi",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Seattle, WA",
          pricePerDay: 65,
          imageUrl: "/camry.png",
        },
        {
          id: 8,
          name: "Mercedes-Benz C-Class",
          rating: 4.8,
          brand: "Mercedes-Benz",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Boston, MA",
          pricePerDay: 72,
          imageUrl: "/camry.png",
        },
        {
          id: 9,
          name: "Tesla Model 3",
          rating: 4.9,
          brand: "Tesla",
          carType: "electric",
          carSeat: 5,
          flexFuel: "Electric",
          setting: "Automatic",
          location: "Austin, TX",
          pricePerDay: 90,
          imageUrl: "/camry.png",
        },
        {
          id: 10,
          name: "Hyundai Tucson",
          rating: 4.6,
          brand: "Hyundai",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Denver, CO",
          pricePerDay: 60,
          imageUrl: "/camry.png",
        },
        {
          id: 11,
          name: "Kia Sportage",
          rating: 4.5,
          brand: "Kia",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Portland, OR",
          pricePerDay: 58,
          imageUrl: "/camry.png",
        },
        {
          id: 12,
          name: "Jeep Wrangler",
          rating: 4.7,
          brand: "Jeep",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Phoenix, AZ",
          pricePerDay: 78,
          imageUrl: "/camry.png",
        },
        {
          id: 13,
          name: "Subaru Outback",
          rating: 4.6,
          brand: "Subaru",
          carType: "wagon",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Minneapolis, MN",
          pricePerDay: 63,
          imageUrl: "/camry.png",
        },
        {
          id: 14,
          name: "Volkswagen Golf",
          rating: 4.4,
          brand: "Volkswagen",
          carType: "hatchback",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Philadelphia, PA",
          pricePerDay: 48,
          imageUrl: "/camry.png",
        },
        {
          id: 15,
          name: "Mazda CX-5",
          rating: 4.7,
          brand: "Mazda",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "San Diego, CA",
          pricePerDay: 62,
          imageUrl: "/camry.png",
        },
        {
          id: 16,
          name: "Lexus RX 350",
          rating: 4.8,
          brand: "Lexus",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Dallas, TX",
          pricePerDay: 85,
          imageUrl: "/camry.png",
        },
        {
          id: 17,
          name: "Volvo XC60",
          rating: 4.6,
          brand: "Volvo",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Hybrid",
          setting: "Automatic",
          location: "Atlanta, GA",
          pricePerDay: 82,
          imageUrl: "/camry.png",
        },
        {
          id: 18,
          name: "Porsche 911",
          rating: 4.9,
          brand: "Porsche",
          carType: "sports",
          carSeat: 2,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Las Vegas, NV",
          pricePerDay: 150,
          imageUrl: "/camry.png",
        },
        {
          id: 19,
          name: "Range Rover Evoque",
          rating: 4.7,
          brand: "Land Rover",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Orlando, FL",
          pricePerDay: 120,
          imageUrl: "/camry.png",
        },
        {
          id: 20,
          name: "Chevrolet Bolt EV",
          rating: 4.5,
          brand: "Chevrolet",
          carType: "electric",
          carSeat: 5,
          flexFuel: "Electric",
          setting: "Automatic",
          location: "San Jose, CA",
          pricePerDay: 68,
          imageUrl: "/camry.png",
        },

        {
          id: 21,
          name: "Toyota Camry",
          rating: 4.8,
          brand: "Toyota",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "New York, NY",
          pricePerDay: 50,
          imageUrl: "/camry.png",
        },
        {
          id: 22,
          name: "Honda Accord",
          rating: 4.7,
          brand: "Honda",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Los Angeles, CA",
          pricePerDay: 55,
          imageUrl: "/camry.png",
        },
        {
          id: 23,
          name: "Ford Mustang",
          rating: 4.6,
          brand: "Ford",
          carType: "sports",
          carSeat: 4,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Chicago, IL",
          pricePerDay: 80,
          imageUrl: "/camry.png",
        },
        {
          id: 24,
          name: "Chevrolet Camaro",
          rating: 4.5,
          brand: "Chevrolet",
          carType: "sports",
          carSeat: 4,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Houston, TX",
          pricePerDay: 75,
          imageUrl: "/camry.png",
        },
        {
          id: 25,
          name: "Nissan Altima",
          rating: 4.4,
          brand: "Nissan",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Miami, FL",
          pricePerDay: 52,
          imageUrl: "/camry.png",
        },
        {
          id: 26,
          name: "BMW 3 Series",
          rating: 4.9,
          brand: "BMW",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "San Francisco, CA",
          pricePerDay: 70,
          imageUrl: "/camry.png",
        },
        {
          id: 27,
          name: "Audi A4",
          rating: 4.5,
          brand: "Audi",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Seattle, WA",
          pricePerDay: 65,
          imageUrl: "/camry.png",
        },
        {
          id: 28,
          name: "Mercedes-Benz C-Class",
          rating: 4.8,
          brand: "Mercedes-Benz",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Boston, MA",
          pricePerDay: 72,
          imageUrl: "/camry.png",
        },
        {
          id: 29,
          name: "Tesla Model 3",
          rating: 4.9,
          brand: "Tesla",
          carType: "electric",
          carSeat: 5,
          flexFuel: "Electric",
          setting: "Automatic",
          location: "Austin, TX",
          pricePerDay: 90,
          imageUrl: "/camry.png",
        },
        {
          id: 30,
          name: "Hyundai Tucson",
          rating: 4.6,
          brand: "Hyundai",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Denver, CO",
          pricePerDay: 60,
          imageUrl: "/camry.png",
        },
        {
          id: 31,
          name: "Kia Sportage",
          rating: 4.5,
          brand: "Kia",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Portland, OR",
          pricePerDay: 58,
          imageUrl: "/camry.png",
        },
        {
          id: 32,
          name: "Jeep Wrangler",
          rating: 4.7,
          brand: "Jeep",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Phoenix, AZ",
          pricePerDay: 78,
          imageUrl: "/camry.png",
        },
        {
          id: 33,
          name: "Subaru Outback",
          rating: 4.6,
          brand: "Subaru",
          carType: "wagon",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Minneapolis, MN",
          pricePerDay: 63,
          imageUrl: "/camry.png",
        },
        {
          id: 34,
          name: "Volkswagen Golf",
          rating: 4.4,
          brand: "Volkswagen",
          carType: "hatchback",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Philadelphia, PA",
          pricePerDay: 48,
          imageUrl: "/camry.png",
        },
        {
          id: 35,
          name: "Mazda CX-5",
          rating: 4.7,
          brand: "Mazda",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "San Diego, CA",
          pricePerDay: 62,
          imageUrl: "/camry.png",
        },
        {
          id: 36,
          name: "Lexus RX 350",
          rating: 4.8,
          brand: "Lexus",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Dallas, TX",
          pricePerDay: 85,
          imageUrl: "/camry.png",
        },
        {
          id: 37,
          name: "Volvo XC60",
          rating: 4.6,
          brand: "Volvo",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Hybrid",
          setting: "Automatic",
          location: "Atlanta, GA",
          pricePerDay: 82,
          imageUrl: "/camry.png",
        },
        {
          id: 38,
          name: "Porsche 911",
          rating: 4.9,
          brand: "Porsche",
          carType: "sports",
          carSeat: 2,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Las Vegas, NV",
          pricePerDay: 150,
          imageUrl: "/camry.png",
        },
        {
          id: 39,
          name: "Range Rover Evoque",
          rating: 4.7,
          brand: "Land Rover",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Orlando, FL",
          pricePerDay: 120,
          imageUrl: "/camry.png",
        },
        {
          id: 40,
          name: "Chevrolet Bolt EV",
          rating: 4.5,
          brand: "Chevrolet",
          carType: "electric",
          carSeat: 5,
          flexFuel: "Electric",
          setting: "Automatic",
          location: "San Jose, CA",
          pricePerDay: 68,
          imageUrl: "/camry.png",
        },
        {
          id: 41,
          name: "Toyota Corolla",
          rating: 4.6,
          brand: "Toyota",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Tampa, FL",
          pricePerDay: 48,
          imageUrl: "/camry.png",
        },
        {
          id: 42,
          name: "Honda Civic",
          rating: 4.5,
          brand: "Honda",
          carType: "hatchback",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Cleveland, OH",
          pricePerDay: 50,
          imageUrl: "/camry.png",
        },
        {
          id: 43,
          name: "Ford Explorer",
          rating: 4.7,
          brand: "Ford",
          carType: "SUV",
          carSeat: 7,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Kansas City, MO",
          pricePerDay: 75,
          imageUrl: "/camry.png",
        },
        {
          id: 44,
          name: "Tesla Model Y",
          rating: 4.9,
          brand: "Tesla",
          carType: "electric",
          carSeat: 5,
          flexFuel: "Electric",
          setting: "Automatic",
          location: "Salt Lake City, UT",
          pricePerDay: 95,
          imageUrl: "/camry.png",
        },
        {
          id: 45,
          name: "BMW X5",
          rating: 4.8,
          brand: "BMW",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Hybrid",
          setting: "Automatic",
          location: "Washington, DC",
          pricePerDay: 110,
          imageUrl: "/camry.png",
        },
        {
          id: 46,
          name: "Hyundai Elantra",
          rating: 4.4,
          brand: "Hyundai",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Columbus, OH",
          pricePerDay: 46,
          imageUrl: "/camry.png",
        },
        {
          id: 47,
          name: "Mazda 6",
          rating: 4.5,
          brand: "Mazda",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Charlotte, NC",
          pricePerDay: 54,
          imageUrl: "/camry.png",
        },
        {
          id: 48,
          name: "Nissan Rogue",
          rating: 4.6,
          brand: "Nissan",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Baltimore, MD",
          pricePerDay: 62,
          imageUrl: "/camry.png",
        },
        {
          id: 49,
          name: "Toyota RAV4 Hybrid",
          rating: 4.8,
          brand: "Toyota",
          carType: "SUV",
          carSeat: 5,
          flexFuel: "Hybrid",
          setting: "Automatic",
          location: "Sacramento, CA",
          pricePerDay: 75,
          imageUrl: "/camry.png",
        },
        {
          id: 50,
          name: "Jaguar F-Type",
          rating: 4.9,
          brand: "Jaguar",
          carType: "sports",
          carSeat: 2,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "New Orleans, LA",
          pricePerDay: 140,
          imageUrl: "/camry.png",
        },
        {
          id: 51,
          name: "Mini Cooper",
          rating: 4.4,
          brand: "Mini",
          carType: "hatchback",
          carSeat: 4,
          flexFuel: "Gasoline",
          setting: "Manual",
          location: "Indianapolis, IN",
          pricePerDay: 55,
          imageUrl: "/camry.png",
        },
        {
          id: 52,
          name: "Volkswagen Passat",
          rating: 4.5,
          brand: "Volkswagen",
          carType: "sedan",
          carSeat: 5,
          flexFuel: "Gasoline",
          setting: "Automatic",
          location: "Oklahoma City, OK",
          pricePerDay: 53,
          imageUrl: "/camry.png",
        },
      ]);
    }, 1500)
  );
};

export const AvailableCars = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const router = useRouter();

  const { data: cars = [], isLoading } = useQuery({
    queryKey: ["cars"],
    queryFn: fetchCars,
  });

  const handleBookClick = (id) => {
    router.push(`/cars/${id}`);
  };
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    carTypes: [],
    fuelTypes: [],
    transmissions: [],
    priceRange: [0, 100],
  });

  const handleFilterChange = (newFilters) => setFilters(newFilters);
  const handleClearFilters = () =>
    setFilters({
      carTypes: [],
      fuelTypes: [],
      transmissions: [],
      priceRange: [0, 100],
    });

  const [sortOption, setSortOption] = useState("recommended");

  const filteredCars = cars.filter((car) => {
    if (car.pricePerDay > filters.priceRange[1]) return false;
    if (filters.carTypes.length > 0 && !filters.carTypes.includes(car.carType))
      return false;
    if (
      filters.fuelTypes.length > 0 &&
      !filters.fuelTypes.includes(car.flexFuel)
    )
      return false;
    if (
      filters.transmissions.length > 0 &&
      !filters.transmissions.includes(car.setting)
    )
      return false;
    return true;
  });

  const sortedCars = [...filteredCars].sort((a, b) => {
    switch (sortOption) {
      case "low":
        return a.pricePerDay - b.pricePerDay;
      case "high":
        return b.pricePerDay - a.pricePerDay;
      case "rating":
        return b.rating - a.rating;
      case "name":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const paginatedCars = sortedCars.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="px-4 ">
      <div className="flex  ">
        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
        />

        <div className=" flex-1 md:px-4">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center border-b border-[#0000001A] mb-4 py-3 gap-3">
            <h1 className="flex flex-col gap-1 text-[#0A0A0A] font-semibold text-2xl md:text-3xl">
              Available Cars
              <span className="hidden lg:blocktext-[#717182] text-sm font-normal">
                {filteredCars.length} cars available
              </span>
            </h1>

            <div className="flex items-center gap-2 justify-between md:justify-end">
              <button
                onClick={() => setIsFilterOpen(true)}
                className="lg:hidden px-3 py-2 bg-[#030213] text-white rounded-md text-sm font-medium flex items-center gap-2 whitespace-nowrap"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                Filter ({filteredCars.length})
              </button>

              <select
                className="border border-gray-300 rounded-md p-2 text-sm focus:outline-none appearance-none bg-[#F3F3F5] min-w-[140px]"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Rating</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedCars.map((car) => (
              <CarCard key={car.id} {...car} onBookClick={handleBookClick} />
            ))}
          </div>
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredCars.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
