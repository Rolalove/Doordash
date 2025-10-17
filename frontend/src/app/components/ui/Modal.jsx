import { useEffect } from "react";

const Modal = ({ children }) => {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
  return (
    <div className="fixed inset-0 flex items-center bg-[#00000080] justify-center z-50">
      {children}
    </div>
  );
};

export default Modal;
