"use client";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { FilterBar } from "../FilterBar";
import { CarCard } from "./CarCard";
import { Pagination } from "./Pagination";
import { getCars, searchCars } from "@/app/lib/cars";
import { CarCardSkeleton } from "../skeleton/CarCardSkeleton";

export const AvailableCars = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const router = useRouter();

  // State to hold search filters from sessionStorage
  const [searchFilters, setSearchFilters] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Read search filters from sessionStorage on component mount AND when storage changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedFilters = sessionStorage.getItem("carSearchFilters");
      if (storedFilters) {
        const filters = JSON.parse(storedFilters);
        setSearchFilters(filters);
      }
      setIsInitialized(true);
    }

    // Listen for custom event when filters are updated
    const handleStorageUpdate = () => {
      const storedFilters = sessionStorage.getItem("carSearchFilters");
      if (storedFilters) {
        const filters = JSON.parse(storedFilters);
        setSearchFilters(filters);
      }
    };

    window.addEventListener("carSearchUpdated", handleStorageUpdate);

    return () => {
      window.removeEventListener("carSearchUpdated", handleStorageUpdate);
    };
  }, []);

  // Check if there are search filters
  const hasSearchFilters =
    searchFilters && (searchFilters.carType || searchFilters.location);

  // Build query key that changes when filters change
  const queryKey = hasSearchFilters
    ? ["cars", "filtered", searchFilters.carType, searchFilters.location]
    : ["cars", "all"];

  // Use searchCars if filters exist,else use getCars
  const { data: carsData, isLoading } = useQuery({
    queryKey: queryKey,
    queryFn: () => {
      if (hasSearchFilters) {
        const filters = {};
        if (searchFilters.carType) filters.carType = searchFilters.carType;
        if (searchFilters.location) filters.location = searchFilters.location;

        return searchCars(filters);
      }
      return getCars();
    },
    enabled: isInitialized, // Only run query after sessionStorage have been checked
  });

  // Extract the results array from the API response
  const cars = carsData?.results || [];

  const handleBookClick = (id) => {
    router.push(`/cars/${id}`);
  };

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    carTypes: [],
    fuelTypes: [],
    transmissions: [],
    price_per_day: [0, 200000],
  });

  const handleFilterChange = (newFilters) => setFilters(newFilters);

  const handleClearFilters = () => {
    setFilters({
      carTypes: [],
      fuelTypes: [],
      transmissions: [],
      price_per_day: [0, 200000],
    });
    // Clear search filters from sessionStorage and state
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("carSearchFilters");
    }
    setSearchFilters(null);
  };

  const [sortOption, setSortOption] = useState("recommended");

  // Filter cars using the correct API field names
  const filteredCars = cars.filter((car) => {
    // Convert price_per_day from string to number
    const pricePerDay = parseFloat(car.price_per_day);

    // Check if price is within the range [min, max]
    if (
      pricePerDay < filters.price_per_day[0] ||
      pricePerDay > filters.price_per_day[1]
    ) {
      return false;
    }

    if (filters.carTypes.length > 0 && !filters.carTypes.includes(car.car_type))
      return false;

    if (
      filters.fuelTypes.length > 0 &&
      !filters.fuelTypes.includes(car.fuel_type)
    )
      return false;

    if (
      filters.transmissions.length > 0 &&
      !filters.transmissions.includes(car.transmission)
    )
      return false;

    return true;
  });

  const sortedCars = [...filteredCars].sort((a, b) => {
    switch (sortOption) {
      case "low":
        return parseFloat(a.price_per_day) - parseFloat(b.price_per_day);
      case "high":
        return parseFloat(b.price_per_day) - parseFloat(a.price_per_day);
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "name":
        return `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`);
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
              <span className="hidden lg:block text-[#717182] text-sm font-normal">
                {filteredCars.length} cars available
                {hasSearchFilters && " (filtered by your search)"}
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

          {/* Show active search filters */}
          {hasSearchFilters && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-blue-900">
                Active filters:
              </span>
              {searchFilters.carType && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {searchFilters.carType}
                </span>
              )}
              {searchFilters.location && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {searchFilters.location}
                </span>
              )}
              {searchFilters.date && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {searchFilters.date}
                </span>
              )}
              <button
                onClick={handleClearFilters}
                className="ml-auto text-sm text-blue-600 hover:text-blue-800 underline"
              >
                Clear search
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:grid-cols-3">
              {[...Array(6)].map((_, index) => (
                <CarCardSkeleton key={index} />
              ))}
            </div>
          ) : filteredCars.length === 0 && !isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-[#717182]">
              <h2 className="text-2xl font-semibold text-[#0A0A0A] mb-2">
                No Cars Available
              </h2>
              <p className="text-sm mb-6 max-w-md">
                We couldn't find any cars matching your search or filters. Try
                adjusting your filters or check back later.
              </p>
              <button
                onClick={handleClearFilters}
                className="px-5 py-2.5 bg-[#030213] text-white rounded-md text-sm font-medium hover:bg-[#1a1a2e] transition-colors"
              >
                Clear Filters
              </button>
          ) : paginatedCars.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-4">
                No cars found matching your criteria
              </p>
              {hasSearchFilters && (
                <button
                  onClick={handleClearFilters}
                  className="bg-[#030213] text-white px-6 py-2 rounded-md hover:bg-gray-800 transition"
                >
                  Clear Search & Show All Cars
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:grid-cols-3">
              {paginatedCars.map((car) => (
                <CarCard key={car.id} {...car} onBookClick={handleBookClick} />
              ))}
            </div>
          )}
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
