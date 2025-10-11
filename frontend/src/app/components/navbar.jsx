"use client";
import Link from "next/link";
import React, { useState } from "react";
import { FaQuestionCircle } from "react-icons/fa";
import Login from "../login/page";
import MobileNav from "./mobileNav";
import { User } from "lucide-react";
import Image from "next/image";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDownIcon, PencilIcon, TrashIcon } from "lucide-react";

const Navbar = () => {
  const [openLogin, setOpenLogin] = useState(false);
  const [isLoggedin, setIsLoggedin] = useState(true);
  const DesktopNavLinks = [
    { name: "Our Fleet", href: "fleet" },
    { name: "Reservations", href: "reservations" },
    { name: "Locations", href: "about" },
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
            {isLoggedin ? (
              <div className="text-right">
                <Menu>
                  <MenuButton className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-sm/6 font-semibold text-black border  shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline data-focus:outline-white">
                    <User size={15} />
                    Lanre
                    <ChevronDownIcon className="size-4 fill-white/60" />
                  </MenuButton>

                  <MenuItems
                    transition
                    anchor="bottom end"
                    className="w-52 origin-top-right rounded-xl bg-white p-1 text-sm/6 text-black transition duration-100 ease-out [--anchor-gap:--spacing(1)] focus:outline-none data-closed:scale-95 data-closed:opacity-0"
                  >
                    <MenuItem className="cursor-pointer ">
                      <button className="group  flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-2  00">
                        <Image
                          src="/icons/booking.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        My bookings
                      </button>
                    </MenuItem>
                    <MenuItem className="cursor-pointer">
                      <button className="group  flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-2  00">
                        <Image
                          src="/icons/likes.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        Saved cars
                      </button>
                    </MenuItem>
                    {/* <div className="my-1 h-px bg-white/5" /> */}
                    <MenuItem className="cursor-pointer">
                      <button className="group  flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-2  00">
                        <Image
                          src="/icons/payment.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        Payment methods
                      </button>
                    </MenuItem>
                    <MenuItem className="cursor-pointer">
                      <Link
                        href="editprofile"
                        className="group  flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-2  00"
                      >
                        <Image
                          src="/icons/userEdit.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        Edit profile
                      </Link>
                    </MenuItem>
                    <hr className="text-slate-200" />
                    <MenuItem className="cursor-pointer">
                      <Link
                        href="editprofile"
                        className="group  flex w-full items-center gap-2 text-[#D4183D] rounded-lg px-3 py-1.5 data-focus:bg-gray-2 00"
                      >
                        <Image
                          src="/icons/logout.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        Logout
                      </Link>
                    </MenuItem>
                  </MenuItems>
                </Menu>
              </div>
            ) : (
              <button className="px-2 py-1 rounded-md bg-black text-white cursor-pointer flex gap-2 items-center">
                <User size={15} />
                Login
              </button>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
