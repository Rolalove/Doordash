"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
// import FAQ from "./components/";
import Footer from "./components/Footer";
import { AvailableCars } from "./components/carlisting/AvailableCars";
import Whychooseautomate from "./components/whyChooseAutomate";
import SuccessStories from "./components/successStories";
import ReadyToFind from "./components/FindOut";

export default function PageContent() {
  const [searchFilters, setSearchFilters] = useState(null);
  const searchParams = useSearchParams();

  const handleSearch = (filters) => {
    setSearchFilters(filters);
    setTimeout(() => {
      const carsSection = document.getElementById("available-cars");
      if (carsSection) {
        carsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  useEffect(() => {
    const scrollTo = searchParams.get("scrollTo");
    if (scrollTo === "available-cars") {
      setTimeout(() => {
        const carsSection = document.getElementById("available-cars");
        if (carsSection) {
          carsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);
    }
  }, [searchParams]);

  return (
    <main>
      <Navbar />

      <Hero onSearch={handleSearch} />
      <section id="available-cars">
        <AvailableCars
          initialSearchFilters={searchFilters}
          onClearFilters={() => {
            setSearchFilters(null);
          }}
        />
      </section>
      <Whychooseautomate/>
      <SuccessStories/>
      <ReadyToFind/>
      <FAQ />
      <Footer />
    </main>
  );
}
