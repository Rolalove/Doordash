"use client";
import Link from "next/link";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, logoutUser } from "../lib/loginUser";
import MobileNav from "./mobileNav";
import { User } from "lucide-react";
import Image from "next/image";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDownIcon } from "lucide-react";
import AuthModalWrapper from "./modals/authModal";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const isLoggedin = !!user;

  const handleLogout = () => {
    logoutUser();
    window.location.href = "/";
  };

  const DesktopNavLinks = [
    { name: "Reservations", href: "/reservations" },
    // { name: "Locations", href: "about" },
  ];

  return (
    <>
      {/* MOBILE NAV */}
      <MobileNav />
      {/* DESKTOP NAV */}
      <nav className="hidden lg:block sticky top-0 z-100 bg-white p-4 text-black">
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
            {isLoggedin ? (
              <div className="text-right">
                <Menu>
                  <MenuButton className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-1.5 text-base font-normal text-[#0A0A0A] cursor-pointer shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline data-focus:outline-white whitespace-nowrap leading-none">
                    <User size={15} />
                    {user?.name || user?.first_name || "GuestUser"}
                    <ChevronDownIcon className="size-4 fill-white/60" />
                  </MenuButton>

                  <MenuItems
                    transition
                    anchor="bottom end"
                    className="w-52 origin-top-right rounded-xl bg-white px-1 py-4 text-sm/6 text-black transition duration-100 ease-out [--anchor-gap:--spacing(1)] focus:outline-none data-closed:scale-95 data-closed:opacity-0"
                  >
                    <MenuItem className="cursor-pointer">
                      <Link
                        href="/reservations"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-200"
                      >
                        <Image
                          src="/icons/booking.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        My bookings
                      </Link>
                    </MenuItem>
                    <MenuItem className="cursor-pointer">
                      <Link
                        href="editprofile"
                        className="group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-gray-200"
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
                      <button
                        onClick={handleLogout}
                        className="group flex w-full items-center gap-2 text-[#D4183D] rounded-lg px-3 py-1.5 data-focus:bg-gray-200"
                      >
                        <Image
                          src="/icons/logout.svg"
                          alt="icon"
                          width={17}
                          height={17}
                        />
                        Logout
                      </button>
                    </MenuItem>
                  </MenuItems>
                </Menu>
              </div>
            ) : (
              <AuthModalWrapper className="px-2 py-1 rounded-md bg-black text-white cursor-pointer flex gap-2 items-center">
                <User size={15} />
                Login
              </AuthModalWrapper>
            )}
            <a
              target="_blank"
              href="https://cap-api-v1.onrender.com/admin/"
              className="px-2 py-1 rounded-md border border-black/10 bg-white text-black cursor-pointer flex gap-2 items-center"
            >
              Admin
            </a>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
