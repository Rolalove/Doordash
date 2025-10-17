import CarDetails from "@/app/components/carlisting/CarDetails";
import { IoMdArrowRoundBack } from "react-icons/io";
import React from "react";
import BookingPayment from "@/app/components/BookingPayment";
import Link from "next/link";

export default function page({ params }) {
  return (
    <section className=" md:min-h-screen md:px-24">
      <div className="border-b mb-3 border-[#0000001A] py-4 px-4">
        <Link href="/" className="flex items-center gap-2 hover:bg-accent">
          <IoMdArrowRoundBack size={16} />{" "}
          <span className="text-sm font-medium">Back to listings</span>
        </Link>
      </div>
      <div className="px-4 lg:flex lg:gap-10">
        <div className="flex-1">
          <CarDetails id={params.id} />
        </div>

        <div className="block w-96">
          <BookingPayment />
        </div>
      </div>
    </section>
  );
}
