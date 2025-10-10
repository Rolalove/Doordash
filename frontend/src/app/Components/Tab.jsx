import React from "react";

export const Tab = ({ label, isActive, onClick }) => {
  return (
    <button
      className={`px-2 py-1  ${
        isActive
          ? "bg-[#FFFFFF] text-[#0A0A0A] text-sm border border-[#00000000] rounded-full"
          : ""
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};
