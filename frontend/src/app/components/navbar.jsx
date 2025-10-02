"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // checks if users scoll is greater than 600px
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return (
    <>
      <nav className="lg:hidden sticky top-0 z-50 bg-white p-4 text-black">
        {/* mobile nav */}
        <div className="flex justify-between">
          <Image
            src="/img/automate-logo.png"
            alt="automate logo"
            width={120}
            height={120}
          />
          <Image src="/icons/menu.svg" alt="menu" width={20} height={20} />
        </div>
      </nav>
      {/* desktop nav when scrollY is greater than 600px */}
      {scrolled ? (
        <nav
          className={
            "bg-white/70 backdrop-blur-md shadow-md text-black sticky top-0 z-50"
          }
        >
          <div className="flex items-center justify-evenly px-10 py-4">
            {/* Logo */}
            <div className="flex items-center gap-5">
              <img src="/img/automate-logo.png" alt="automate logo" />
              {/* Links */}
              <div className="flex gap-5">
                <Link href="/fleet">Fleet</Link>
                <Link href="/reservations">Reservations</Link>
                <Link href="/about">About</Link>
                <Link href="/contact">Contact</Link>
              </div>
            </div>

            <div className="flex items-center bg-gray-100 px-4 py-2 rounded-md">
              <Image
                src="/icons/search.svg"
                alt="search"
                className="mr-2"
                width={15}
                height={15}
              />
              <input
                type="text"
                placeholder="Search cars, brands, or models..."
                className="bg-transparent outline-none text-sm w-sm"
              />
            </div>
            {/* Right Section */}
            <div className="flex gap-5 items-center">
              <img src="/icons/profile-icon.svg" alt="profile icon" />
              <button className="border px-4 py-1 rounded-md cursor-pointer">
                Login
              </button>
              <button className="px-4 py-2 rounded-md bg-black text-white cursor-pointer">
                Sign Up
              </button>
            </div>
          </div>
        </nav>
      ) : (
        // default nav when user isnt scrolling
        <nav className="hidden lg:block sticky top-0 z-50 bg-white p-4 text-black">
          <div className="flex items-center justify-between px-10">
            <img src="/img/automate-logo.png" alt="automate logo" />
            <div className="flex gap-10">
              <Link href="fleet">Fleet</Link>
              <Link href="reservations">Reservations</Link>
              <Link href="about">About</Link>
              <Link href="contact">Contact</Link>
            </div>
            <div className="flex gap-5 items-center">
              <img src="/icons/phone.svg" alt="phone" />
              <span>(555) 123-4567</span>
              <img src="/icons/profile-icon.svg" alt="profile icon" />
              <button className="border px-4 py-1 rounded-md cursor-pointer">
                Login
              </button>
              <button className="px-4 py-2 rounded-md bg-black text-white cursor-pointer">
                Sign Up
              </button>
            </div>
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
