"use client";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { AvailableCars } from "./Components/carlisting/AvailableCars";
import PaystackDummy from "./components/modals/PaystackDummy";
export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <section id="available-cars">
        <AvailableCars />
      </section>
      <FAQ />
      <PaystackDummy />
      <Footer />
    </main>
  );
}
