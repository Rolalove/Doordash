"use client";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { AvailableCars } from "./Components/carlisting/AvailableCars";
import { AvailableCars } from "./components/carlisting/AvailableCars";
export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <section id="available-cars">
        <AvailableCars />
      </section>
      <FAQ />
      <Footer />
    </main>
  );
}
