"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginUser } from "../lib/loginUser";
import {
  AiOutlineClose,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import { useRouter } from "next/navigation";

export default function Login({ onClose, onSwitchToSignup }) {
  const [showPassword, setShowPassword] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      onClose();
      router.push("/reservations");
      console.log("Login successful:", data);
    },
    onError: (error) => {
      console.error("Login failed:", error.message);
      alert(error.message || "Login failed. Please try again.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    loginMutation.mutate({
      email: formData.get("email"),
      password: formData.get("password"),
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#00000080] z-50">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 relative transition">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          disabled={loginMutation.isPending}
        >
          <AiOutlineClose size={22} />
        </button>
        <h2 className="text-2xl text-black font-semibold text-center">
          Welcome Back
        </h2>
        <p className="text-gray-500 text-sm text-center">
          Sign in to your AutoMate account
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-bold text-black">Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              required
              disabled={loginMutation.isPending}
              className="mt-1 w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="text-sm font-bold text-black">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                required
                disabled={loginMutation.isPending}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none pr-10 disabled:bg-gray-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400"
                disabled={loginMutation.isPending}
              >
                {showPassword ? (
                  <AiOutlineEyeInvisible size={20} />
                ) : (
                  <AiOutlineEye size={20} />
                )}
              </button>
            </div>
          </div>
          {loginMutation.isError && (
            <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded">
              {loginMutation.error?.message ||
                "Login failed. Please try again."}
            </div>
          )}
          {/* <div className="flex justify-end">
            <a href="#" className="text-sm text-black hover:underline">
              Forgot password?
            </a>
          </div> */}
          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="bg-[#030213] w-full rounded-lg text-white py-2 font-medium hover:bg-gray-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loginMutation.isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{" "}
          <button
            onClick={onSwitchToSignup}
            disabled={loginMutation.isPending}
            className="text-black font-medium hover:underline cursor-pointer disabled:text-gray-400"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
