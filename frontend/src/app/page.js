"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";


export default function Page() {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <Navbar />
      <Hero />
      <FAQ />
      <Footer />
    </main>
  );
}
