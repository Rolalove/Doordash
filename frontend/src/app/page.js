"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import BookingPayment from "./components/BookingPayment";
import { AvailableCars } from "@/components/carlisting/AvailableCars";

export default function Page() {
  return (
    <main>
      <BookingPayment />
      <Navbar />
      <Hero />
      <AvailableCars />
      <FAQ />
      <Footer />
    </main>
  );
}