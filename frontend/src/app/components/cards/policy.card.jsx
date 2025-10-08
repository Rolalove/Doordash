import React from "react";

const PolicyCard = () => {
  return (
    <>
      <div className="bg-white text-black border border-black/10 p-6 w-full max-w-3xl rounded-md">
        <h1 className="mb-4">Rental Policies</h1>
        <div>
          <h1>Age requirements</h1>
          <p className="text-[#717182]">
            Minimum age: 21 years. Additional fees may apply for drivers under
            25
          </p>
        </div>
        <hr className="text-black/10 my-5" />
        <div>
          <h1>Required Documents</h1>
          <li className="text-[#717182]">Valid drivers licence</li>
          <li className="text-[#717182]">Credit card in driver's name</li>
          <li className="text-[#717182]">Government-issued ID</li>
        </div>
        <hr className="text-black/10 my-5" />
        <div>
          <h1>Fuel Policy</h1>
          <p className=" text-[#717182]">
            Full-to-full. Pick up with full tank, return with full tank. Fuel
            charges apply if returned with less fuel.
          </p>
        </div>
        <hr className="text-black/10 my-5" />
        <div>
          <h1>Cancellation Policy</h1>
          <p className=" text-[#717182]">
            Free cancellation up to 24 hours before pickup. Cancellations within
            24 hours may incur fees.
          </p>
        </div>
        <hr className="text-black/10 my-5" />
      </div>
    </>
  );
};

export default PolicyCard;
