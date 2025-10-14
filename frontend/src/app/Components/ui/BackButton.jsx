import { ArrowLeftIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const BackButton = () => {
  return (
    <>
      <div className="border-b border-b-black/10 py-4 lg:px-25 md:px-5 sticky top-0 z-50 bg-white">
        <Link className="cursor-pointer flex gap-2 items-center" href="/">
          <ArrowLeftIcon />
          <Image
            src="/img/automate-logo.png"
            width={150}
            height={150}
            alt="logo"
          />
        </Link>
      </div>
    </>
  );
};

export default BackButton;
