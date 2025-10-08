"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { FaQuestionCircle } from "react-icons/fa";
import Login from "../login/page";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);

  const navLinks = [
    { name: "Fleet", href: "fleet" },
    { name: "Reservations", href: "reservations" },
    { name: "About", href: "about" },
    { name: "Contact", href: "contact" },
  ];

  return (
    <>
      {/* MOBILE NAV */}
      <nav className="lg:hidden sticky top-0 z-50 bg-white p-4 text-black shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Image
              src="/img/automate-logo.png"
              alt="AutoMate logo"
              width={120}
              height={120}
            />
          </div>

          <button onClick={() => setOpen(true)} className="p-2">
            <Image src="/icons/menu.svg" alt="menu" width={20} height={20} />
          </button>
        </div>
      </nav>
      {/* Sidebar Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          onClick={() => setOpen(false)}
        />
      )}
      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-72 bg-white z-[60] shadow-xl transform transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        } flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b">
          <div className="flex items-center gap-2">
            <Image
              src="/img/automate-logo.png"
              alt="AutoMate logo"
              width={120}
              height={120}
            />
          </div>
          <button onClick={() => setOpen(false)} className="p-1 text-black">
            X
          </button>
        </div>

        {/* Login Section */}
        <div className="m-4 bg-blue-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 mb-1">
            Log in to customize your experience
          </h3>
          <p className="text-xs text-blue-700 mb-3 leading-snug">
            Create an account to secure your reservation and unlock member
            benefits
          </p>
          {/* login logic  mobile*/}
          <button className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium  rounded-md hover:bg-blue-700 transition-colors" >
         Login
      </button>
      
        </div>

        {/* Navigation Links */}
        <div className="px-4 space-y-4 mt-4">
          {navLinks.map((link, index) => (
            <Link
              key={index}
              href={link.href}
              className="block text-gray-800 text-sm transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </div>
        <hr className="bg-black/10 my-7" />

        {/* Footer */}
        <div className=" px-4 flex items-center gap-2 text-gray-700 text-sm">
          <Image
            src="icons/question.svg"
            alt="question"
            width={20}
            height={20}
          />
          <span>Help</span>
        </div>
      </aside>
      {/* DESKTOP NAV */}
      <nav className="hidden lg:block sticky top-0 z-50 bg-white p-4 text-black">
        <div className="flex items-center justify-between px-10">
          <img src="/img/automate-logo.png" alt="automate logo" />
          <div className="flex gap-10">
            {navLinks.map((link, index) => (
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
            <img src="/icons/phone.svg" alt="phone" />
            <span>+234 123 456 789</span>
            <img src="/icons/profile-icon.svg" alt="profile icon" />
            {/* login logic desktop*/}
             
          <div>
      {openLogin && <Login onClose={() => setOpenLogin(false)} className='' />}
      <button
        onClick={() => setOpenLogin(true)}
        className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium  rounded-md hover:bg-blue-700 transition-colors"
      >
         Login
      </button>
    </div>
         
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
