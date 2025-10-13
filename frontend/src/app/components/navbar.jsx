import Link from "next/link";
import React, { useState } from "react";
import { FaQuestionCircle } from "react-icons/fa";

const Navbar = () => {
  const DesktopNavLinks = [
    { name: "Fleet", href: "fleet" },
    { name: "Reservations", href: "reservations" },
    { name: "About", href: "about" },
  ];

  return (
    <>
      {/* MOBILE NAV */}
      <MobileNav />
      {/* DESKTOP NAV */}
      <nav className="hidden lg:block sticky top-0 z-50 bg-white p-4 text-black">
        <div className="flex items-center justify-between px-10">
          <img src="/img/automate-logo.png" alt="automate logo" />
          <div className="flex gap-10">
            {DesktopNavLinks.map((link, index) => (
              <Link
                key={index}
                href={link.href}
                className="block text-gray-800"
              >
                {link.name}
              </Link>
            ))}
          </div>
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
    </>
  );
};

export default Navbar;