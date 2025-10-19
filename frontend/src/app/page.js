"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { AvailableCars } from "./components/carlisting/AvailableCars";
import RESETPASSWORD from "./components/modals/resetpassword";

export default function Page() {
  const [searchFilters, setSearchFilters] = useState(null);
  const handleSearch = (filters) => {
    setSearchFilters(filters);
    setTimeout(() => {
      const carsSection = document.getElementById("available-cars");
      if (carsSection) {
        carsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  return (
    <main>
      <Navbar />
      <Hero onSearch={handleSearch} />
      <section id="available-cars">
        <AvailableCars
          initialSearchFilters={searchFilters}
          onClearFilters={() => {
            console.log("🧹 Clearing filters");
            setSearchFilters(null);
          }}
        />
      </section>
      <RESETPASSWORD />
      <FAQ />
      <Footer />
    </main>
  );
}
