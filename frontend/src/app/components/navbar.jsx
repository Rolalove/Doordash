import Image from "next/image";
import Link from "next/link";
import React from "react";

const Navbar = () => {
  return (
    <>
      <nav className="bg-white p-4 text-black">
        <div className="flex items-center justify-between px-10">
          <Image
            src="/img/automate-logo.png"
            alt="automate logo"
            width={150}
            height={150}
          />
          <div className="flex gap-10">
            <Link href="fleet">Fleet</Link>
            <Link href="reservations">Reservations</Link>
            <Link href="about">About</Link>
            <Link href="contact">Contact</Link>
          </div>
          <div className="flex gap-5 items-center">
            <img src="phone.svg" alt="phone" />
            <span>(555) 123-4567</span>
            <img src="profile-icon.svg" alt="profile icon" />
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
