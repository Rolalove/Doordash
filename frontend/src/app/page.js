"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import BookingPayment from "./components/BookingPayment";

export default function Page() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <BookingPayment />
      <Navbar />
      <Hero />
      <FAQ />
      <Footer />
    </main>
  );
}
