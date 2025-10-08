import React from "react";

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black opacity-60"
        onClick={onClose}
      ></div>

      {/* Modal content */}
      <div
        className="
          relative bg-white shadow-lg 
          w-full max-w-5xl z-10
          max-h-[90vh] overflow-y-auto
        "
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
        >
          ✕
        </button>

        {/* Modal body */}
        {children}
      </div>
    </div>
  );
};

export default Modal;
