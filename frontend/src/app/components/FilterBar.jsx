import React from "react";
import { TbCurrencyNaira } from "react-icons/tb";
const car_type = [
  { brand: "SEDAN" },
  { brand: "SUV" },
  { brand: "SPORTS" },
  { brand: "COMPACTS" },
  { brand: "ELECTRIC" },
  { brand: "CONVERTIBLE" },
  { brand: "VAN" },
];
const fuel_type = [
  { flexFluel: "GASOLINE" },
  { flexFluel: "ELECTRIC" },
  { flexFluel: "HYBRID" },
  { flexFluel: "DIESEL" },
];
const transmission = [{ setting: "AUTOMATIC" }, { setting: "MANUAL" }];

export const FilterBar = ({
  filters,
  onFilterChange,
  onClearFilters,
  isOpen,
  onClose,
}) => {
  const handleCarTypeChange = (carType) => {
    const newCarTypes = filters.carTypes.includes(carType)
      ? filters.carTypes.filter((type) => type !== carType)
      : [...filters.carTypes, carType];

    onFilterChange({ ...filters, carTypes: newCarTypes });
  };

  const handleFuelTypeChange = (fuelType) => {
    const newFuelTypes = filters.fuelTypes.includes(fuelType)
      ? filters.fuelTypes.filter((type) => type !== fuelType)
      : [...filters.fuelTypes, fuelType];

    onFilterChange({ ...filters, fuelTypes: newFuelTypes });
  };

  const handleTransmissionChange = (transmission) => {
    const newTransmissions = filters.transmissions.includes(transmission)
      ? filters.transmissions.filter((type) => type !== transmission)
      : [...filters.transmissions, transmission];

    onFilterChange({ ...filters, transmissions: newTransmissions });
  };

  const handlePriceRangeChange = (e) => {
    const maxPrice = parseInt(e.target.value);
    onFilterChange({ ...filters, price_per_day: [0, maxPrice] });
  };
  function capitalize(word) {
    return word.charAt(0) + word.slice(1).toLowerCase();
  }
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-white bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
        fixed lg:static inset-y-0 left-0 z-50
        bg-white border-r border-[#0000001A] px-4 py-4 w-72 lg:w-48
        transform transition-transform duration-300 ease-in-out 
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        overflow-y-auto
      `}
      >
        <div className="border-b border-[#0000001A] pb-4 mb-4 flex justify-between items-center">
          <h3 className="font-semibold text-lg">Filters</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={onClearFilters}
              className="text-sm text-[#0A0A0A] font-medium hover:text-blue-800"
            >
              Clear
            </button>

            <button
              onClick={onClose}
              className="lg:hidden text-2xl text-[#0A0A0A] hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>

        <div className="mb-6">
          <p className="font-medium mb-3 text-[#0A0A0A] text-sm">Car Type</p>
          <div className="border-b border-[#0000001A] pb-4">
            {car_type.map(({ brand }) => (
              <div
                key={brand}
                className="flex items-start gap-2 mb-2 capitalize"
              >
                <input
                  type="checkbox"
                  checked={filters.carTypes.includes(brand)}
                  onChange={() => handleCarTypeChange(brand)}
                  className="mt-1 accent-[#030213]"
                />
                <p className="text2">{capitalize(brand)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <p className="font-medium mb-3 text-[#0A0A0A] text-sm">
            Price Range (per day)
          </p>
          <div className="pb-4">
            <input
              type="range"
              min="0"
              max="200000"
              value={filters.price_per_day[1]}
              onChange={handlePriceRangeChange}
              className="w-full accent-[#030213]"
            />
            <div className="flex justify-between  text-sm text-gray-600 mt-1">
              <span className="flex ">
                <TbCurrencyNaira size={18} />0
              </span>
              <span className="flex">
                <TbCurrencyNaira size={18} />
                {filters.price_per_day[1]}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="font-medium mb-3 text-[#0A0A0A] text-sm">Fuel Type</p>
          <div className="border-b border-[#0000001A] pb-4">
            {fuel_type.map(({ flexFluel }) => (
              <div key={flexFluel} className="flex items-start gap-2 mb-2">
                <input
                  type="checkbox"
                  checked={filters.fuelTypes.includes(flexFluel)}
                  onChange={() => handleFuelTypeChange(flexFluel)}
                  className="mt-1"
                />
                <p className="text2">{capitalize(flexFluel)}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-medium mb-3 text-[#0A0A0A] text-sm">
            Transmission
          </p>
          <div className=" border-[#0000001A] pb-4">
            {transmission.map(({ setting }) => (
              <div key={setting} className="flex items-start gap-2 mb-2">
                <input
                  type="checkbox"
                  checked={filters.transmissions.includes(setting)}
                  onChange={() => handleTransmissionChange(setting)}
                  className="mt-1 accent-[#030213]"
                />
                <p className="text2">{capitalize(setting)}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
};
