"use client";
import React from "react";
import { Tab } from "./Tab";
import { useState } from "react";
import PolicyCard from "./cards/policy.card";
import CustomerReviews from "./cards/review.card";
import PickupLocation from "./cards/pickupLocation.card";

export const TabList = () => {
  const [active, setActive] = useState("features");

  return (
    <>
      <div className="bg-[#ECECF0] grid  grid-cols-4 mb-20 rounded-full px-1 py-1 ">
        <Tab
          className="border-b-2 border-[#FDC700]"
          label="Features"
          isActive={active === "features"}
          onClick={() => setActive("features")}
        />
        <Tab
          label="Policies"
          isActive={active === "policies"}
          onClick={() => setActive("policies")}
        />
        <Tab
          label="Reviews"
          isActive={active === "reviews"}
          onClick={() => setActive("reviews")}
        />
        <Tab
          label="Location"
          isActive={active === "location"}
          onClick={() => setActive("location")}
        />
      </div>
      <div>
        {active === "features" && <div>Feature Content</div>}
        {active === "policies" && (
          <div>
            <PolicyCard />
          </div>
        )}
        {active === "reviews" && (
          <div>
            <CustomerReviews />
          </div>
        )}
        {active === "location" && (
          <div>
            <PickupLocation />
          </div>
        )}
      </div>
    </>
  );
};
