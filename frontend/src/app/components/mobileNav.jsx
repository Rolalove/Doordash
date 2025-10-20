"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCurrentUser, logoutUser } from "../lib/loginUser";
import UserCard from "./userVerified";
import Modal from "./ui/Modal";
import Login from "../login/page";
import AuthModalWrapper from "./modals/authModal";

const MobileNav = () => {
  const [open, setOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  // Fetch current user data
  const { data: user, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const isAuthenticated = !!user;

  const handleLogout = () => {
    logoutUser();
    window.location.href = "/";
  };

  const GuestMobileNavLink = [
    { name: "Manage booking", href: "bookings", icon: "icons/booking.svg" },
    { name: "Help", href: "#", icon: "icons/question.svg" },
  ];
  const MobileNavLinks = [
    { name: "Our fleet", icon: "icons/fleet.svg", href: "#" },
    { name: "Our offices", icon: "icons/office.svg", href: "#" },
    { name: "English", icon: "icons/globe.svg", href: "#" },
    {
      name: "Refer a friend",
      icon: "icons/refer.svg",
      href: "#",
      bonus: "180",
    },
  ];

  const UserMobileNavLink = [
    { name: "My bookings", icon: "icons/booking.svg", href: "/reservations" },
    { name: "Edit profile", icon: "icons/userEdit.svg", href: "/editprofile" },
  ];

  return (
    <>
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
        className={`fixed top-0 right-0 p-4 h-full w-72 overflow-auto bg-white z-50 shadow-xl transform transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        } flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between  py-4">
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
        {isAuthenticated ? (
          <div className="bg-gray-50 rounded-lg p-4 mb-2">
            <div className="flex items-center gap-2">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user?.name || user?.first_name || "Guest User"}
                </p>
                <Link href="/profile" className="text-xs text-gray-500">
                  View profile
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-900 mb-1">
              Log in to customize your experience
            </h3>
            <p className="text-xs text-blue-700 mb-3 leading-snug">
              Create an account to secure your reservation and unlock member
              benefits
            </p>
            <AuthModalWrapper className="bg-blue-600 text-white w-full py-2 rounded-md text-sm font-medium hover:bg-blue-700">
              Login
            </AuthModalWrapper>
          </div>
        )}

        {/* Navigation Links */}
        {isAuthenticated ? (
          <div className=" space-y-4 mt-4">
            {UserMobileNavLink.map((link, index) => (
              <div className="flex items-center gap-3" key={index}>
                <Image src={link.icon} alt="icon" width={17} height={17} />
                <Link
                  href={link.href}
                  className="block text-gray-800 text-[15px] transition-colors"
                >
                  {link.name}
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className=" space-y-4 mt-4">
            {GuestMobileNavLink.map((link, index) => (
              <div className="flex items-center gap-3" key={index}>
                <Image src={link.icon} alt="icon" width={17} height={17} />
                <Link
                  href={link.href}
                  className="block text-gray-800 text-[15px] transition-colors"
                >
                  {link.name}
                </Link>
              </div>
            ))}
          </div>
        )}
        <hr className="text-black/10 w-[15rem] mx-auto my-7" />

        {/* Footer */}
        <div className="space-y-5 ">
          {MobileNavLinks.map((link, index) => (
            <div className="  flex items-center gap-2 text-[15px] " key={index}>
              <Image src={link.icon} alt="icon" width={17} height={17} />
              <Link href={link.href} className="block text-gray-800">
                {link.name}
              </Link>
              <p className="pl-20 text-xs">
                {link.bonus ? "+" + link.bonus + "⚡" : ""}
              </p>
            </div>
          ))}
        </div>
        <hr className="text-black/10 w-[15rem] mx-auto mt-7" />
        {isAuthenticated && (
          <button
            onClick={handleLogout}
            className="text-start text-[#D4183D] flex items-center gap-3 pl-4 py-2"
          >
            <Image src="icons/logout.svg" alt="icon" width={17} height={17} />
            Logout
          </button>
        )}
      </aside>
      {/* Login modal when login button is clicked */}
      <div className="z-50">
        <Modal isOpen={openModal} onClose={() => setOpenModal(false)}>
          <Login onClose={() => setOpenModal(false)} />
        </Modal>
      </div>
    </>
  );
};

export default MobileNav;
