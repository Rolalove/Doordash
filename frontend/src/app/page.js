"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./Components/Footer";
import { AvailableCars } from "@/app/Components/carlisting/AvailableCars";

export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <AvailableCars />
      <FAQ />
      <Footer />
    </main>
  );
}
