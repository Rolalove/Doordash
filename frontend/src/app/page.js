"use client";
import { useState } from "react";
import Navbar from "./components/navbar";
import Hero from "./pages/hero";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { AvailableCars } from "./Components/carlisting/AvailableCars";
import NotificationBar from "./components/ui/NotificationBar";
import SucessNotification from "./components/ui/SucessNotification";

export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <AvailableCars />
      <NotificationBar />
      <SucessNotification />
      <FAQ />
      <Footer />
    </main>
  );
}
