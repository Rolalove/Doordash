"use client";
import { useState } from "react";
import Modal from "../ui/Modal";
import Login from "@/app/login/page";
import Signup from "@/app/signup/page";

export default function AuthModalWrapper({ className, children }) {
  const [open, setOpen] = useState(false);
  const [authMode, setAuthMode] = useState("signin"); // 'signin' or 'signup'

  const handleSwitchMode = (mode) => {
    setAuthMode(mode);
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setAuthMode("signin");
        }}
        className={className}
      >
        {children}
      </button>

      <Modal isOpen={open} onClose={() => setOpen(false)}>
        {authMode === "signin" ? (
          <Login
            onClose={() => setOpen(false)}
            onSwitchToSignup={() => handleSwitchMode("signup")}
          />
        ) : (
          <Signup
            onClose={() => setOpen(false)}
            onSwitchToSignin={() => handleSwitchMode("signin")}
          />
        )}
      </Modal>
    </>
  );
}
