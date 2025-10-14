"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AiOutlineClose,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import { FaGoogle } from "react-icons/fa";

export default function Login({ onClose, onSwitchToSignup }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="fixed inset-0  flex items-center justify-center  bg-[#00000080] z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md   p-6 relative transition">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
        >
          <AiOutlineClose size={22} />
        </button>

        {/* Header */}
        <h2 className="text-2xl text-black font-semibold text-center">
          Welcome Back
        </h2>
        <p className="text-gray-500 text-sm text-center">
          Sign in to your AutoMate account
        </p>

        {/* Form */}
        <form className="mt-6 space-y-4">
          {/* Email */}
          <div>
            <label className="text-sm font-bold text-black ">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className="mt-1 w-full rounded-lg border border-gray-300 text-black  px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-bold text-black">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400"
              >
                {showPassword ? (
                  <AiOutlineEyeInvisible size={20} />
                ) : (
                  <AiOutlineEye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <a href="#" className="text-sm text-black hover:underline">
              Forgot password?
            </a>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className="bg-[#030213] w-full rounded-lg  text-white py-2 font-medium hover:bg-gray-700 transition"
          >
            Sign In
          </button>

          {/* Divider */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-xs text-gray-400">OR</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            className="w-full flex items-center text-black  justify-center gap-2 rounded-lg border py-2 font-medium hover:bg-gray-50 transition"
          >
            <FaGoogle size={20} /> Continue with Google
          </button>
        </form>

        {/* Form Footer */}
        <p className="text-center text-sm  text-gray-500 mt-6">
          Don’t have an account?{" "}
          <button
            // href="signup"
            onClick={onSwitchToSignup}
            className="text-black font-medium hover:underline cursor-pointer"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
