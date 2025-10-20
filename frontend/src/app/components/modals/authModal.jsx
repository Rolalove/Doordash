"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "../ui/Modal";
import Login from "@/app/login/page";
import Signup from "@/app/signup/page";

export default function AuthModalWrapper({
  className,
  children,
  defaultMode = "signin",
  redirectTo,
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authMode, setAuthMode] = useState(defaultMode);

  const handleSwitchMode = (mode) => setAuthMode(mode);

  const handleAuthSuccess = () => {
    setOpen(false);
    router.push(redirectTo || "/reservations");
  };

  return (
    <div>
      <button
        onClick={() => {
          setOpen(true);
          setAuthMode(defaultMode);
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
            redirectTo={redirectTo || "/reservations"}
          />
        ) : (
          <Signup
            onClose={handleAuthSuccess}
            onSwitchToSignin={() => handleSwitchMode("signin")}
            redirectTo={redirectTo || "/reservations"}
          />
        )}
      </Modal>
    </div>
  );
}
