import React from "react";
import { IoMdArrowRoundBack } from "react-icons/io";
export const BackToListing = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 hover:bg-[#ECECF080] px-3 py-2 rounded-md"
    >
      <IoMdArrowRoundBack size={16} />{" "}
      <span className="text-sm font-medium">Back to listings</span>
    </button>
  );
};
