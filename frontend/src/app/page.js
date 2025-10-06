"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
// import PolicyCard from "./components/cards/policy.card";
// import CustomerReviews from "./components/cards/review.card";
// import PickupLocation from "./components/cards/pickupLocation.card";
// import SoftReserveModal from "./components/modals/softreserve.modal";
// import Modal from "./components/ui/Modal";

export default function Home() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Navbar />
      <Hero />
      <div className=" bg-pink-300 h-screen">
        <button
          onClick={() => setOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md"
        >
          Open Modal
        </button>
        {/* <Modal isOpen={open} onClose={() => setOpen(false)}> */}
        {/* <SoftReserveModal /> */}
        {/* <h2 className="text-xl font-bold mb-4">Reusable Modal</h2>
          <p className="text-gray-600 dark:text-gray-300">
            This modal works without Framer Motion ✨
          </p>
          <button
            onClick={() => setOpen(false)}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
          >
            Close
          </button> */}
        {/* </Modal>
        <PolicyCard /> */}
      </div>
      {/* <CustomerReviews />
      <PickupLocation /> */}
    </>
  );
}
