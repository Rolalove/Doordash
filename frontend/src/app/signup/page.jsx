"use client";
import { useState } from "react";
import {
  AiOutlineClose,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import { IoMdArrowBack } from "react-icons/io";
import { registerUser } from "../lib/registerApi";
import SucessNotification from "../Components/ui/SucessNotification";

export default function Signup({ onClose }) {
  // text info
  const fromInfo = {
    firstInfo: "Personal info",
    secondInfo: "driver info",
    repOne: "Step 1 of 2",
    repTwo: "Step 2 of 2",
    headOne: "Welcome to Automate",
  };

  // multi step form logic
  const [currentStep, setCurrentStep] = useState(1);
  const handleGoingBackForm = () => setCurrentStep((prev) => prev - 1);

  // form data for signup
  const [formData, setFormData] = useState({
    firstName: "",
    surName: "",
    email: "",
    password: "",
    passwordCheck: "",
    licenseNumber: "",
    licenseState: "",
    dob: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // show toast notification
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // handle input change + confirm password logic
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Password matching validation
    if (name === "password" || name === "passwordCheck") {
      if (
        (name === "passwordCheck" && value !== formData.password) ||
        (name === "password" && formData.passwordCheck && formData.passwordCheck !== value)
      ) {
        setErrors((prev) => ({ ...prev, password: "Passwords do not match" }));
      } else {
        setErrors((prev) => ({ ...prev, password: "" }));
      }
    }
  };

  // form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.passwordCheck) {
      setErrors((prev) => ({ ...prev, password: "Passwords do not match" }));
      return;
    }

    if (formData.password.length < 8) {
      setErrors((prev) => ({ ...prev, password: "Password must be at least 8 characters" }));
      return;
    }

    try {
      const result = await registerUser(formData);
      setErrorMessage("");
      setShowSuccess(true);
    } catch (err) {
      setErrorMessage(err.message);
      setShowSuccess(true);
    }
  };

  // next step
  const handleNextStep = (e) => {
    e.preventDefault();
    const stepErrors = {};

    if (currentStep === 1) {
      if (!formData.firstName) stepErrors.firstName = "First name is required";
      if (!formData.surName) stepErrors.surName = "Surname is required";
      if (!formData.email) stepErrors.email = "Email is required";
      if (!formData.password) stepErrors.password = "Password is required";
      if (!formData.passwordCheck) stepErrors.passwordCheck = "Confirm your password";
      if (formData.password !== formData.passwordCheck)
        stepErrors.password = "Passwords do not match";
      if (formData.password.length < 8)
        stepErrors.password = "Password must be at least 8 characters";
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});
    setCurrentStep((prev) => prev + 1);
  };

  // progress bar logic
  const totalform = 2;
  const bar = (currentStep / totalform) * 100 + "%";

  function backanddriverinfo() {
    return (
      <div className="flex gap-2.5 align-top" onClick={handleGoingBackForm}>
        <IoMdArrowBack className="cursor-pointer" />
        <div>Driver Information</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 grid place-items-center bg-[#00000080] z-50 px-4">
      <div className="w-full max-w-sm rounded-lg shadow-lg p-6 bg-white">
        {/* Success Notification */}
        {showSuccess && (
          <SucessNotification
            message={errorMessage ? errorMessage : "Account created successfully 🎉"}
            type={errorMessage ? "error" : "success"}
            onClose={() => setShowSuccess(false)}
          />
        )}

        <div className="flex justify-between">
          <h2 className="text-2sm text-black font-semibold mb-6 text-center">
            {currentStep === 2 ? backanddriverinfo() : fromInfo.headOne}
          </h2>
          <div className="flex hover:text-[#717182]" onClick={onClose}>
            <AiOutlineClose />
          </div>
        </div>

        <div className="flex justify-between text-sm text-[#404070] mb-2">
          <p>{currentStep === 2 ? fromInfo.repTwo : fromInfo.repOne}</p>
          <p>{currentStep === 2 ? fromInfo.secondInfo : fromInfo.firstInfo}</p>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-black h-2 rounded-full transition-all"
            style={{ width: bar }}
          ></div>
        </div>

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <form className="grid gap-4" onSubmit={handleNextStep}>
            <div className="flex gap-4">
              <div>
                <label className="text-sm text-black block mb-1">First Name</label>
                <input
                  required
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Lanre"
                  type="text"
                  className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                />
                {errors.firstName && (
                  <p className="text-xs text-red-500">{errors.firstName}</p>
                )}
              </div>

              <div>
                <label className="text-sm text-black block mb-1">Surname</label>
                <input
                  required
                  name="surName"
                  value={formData.surName}
                  onChange={handleChange}
                  placeholder="Thade"
                  type="text"
                  className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                />
                {errors.surName && (
                  <p className="text-xs text-red-500">{errors.surName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm text-black block mb-1">Email Address</label>
              <input
                required
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@email.com"
                type="email"
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            {/* ========================================================= Password begin========================================================== */}
            <div>
              <label className="text-sm font-bold text-black">
                Create Password
              </label>
              <div className="relative mt-1 grid gap-3">
                {/* Password Input */}
                <input
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border text-1xl border-gray-300 text-black px-3 py-2 focus:border-black focus:ring-1 focus:ring-black outline-none pr-10"
                />

                {/* Confirm Password Input */}
                <input
                  required
                  name="passwordCheck"
                  value={formData.passwordCheck}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  className="w-full rounded-lg border text-1xl border-gray-300 text-black px-3 py-2 focus:border-black focus:ring-1 focus:ring-black outline-none pr-10"
                />

                {/* Eye Icon */}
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

              {/* Error Message */}
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <p className="text-[#717182] text-xs mt-1">8+ characters, 1 number</p>

            <button
              type="submit"
              disabled={
                !formData.password ||
                !formData.passwordCheck ||
                errors.password ||
                formData.password.length < 8
              }
              className={`mt-4 w-full cursor-pointer py-2 rounded-lg text-sm font-medium transition ${
                errors.password || formData.password.length < 8
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-black text-white hover:bg-gray-900"
              }`}
            >
              Continue
            </button>
            {/* ========================================================= Password end========================================================== */}
          </form>
        )}

        {/* Step 2: Driver Information */}
        {currentStep === 2 && (
          <form onSubmit={handleSubmit}>
            <div>
              <label className="text-sm text-black block mb-1">
                License Number
              </label>
              <input
                name="licenseNumber"
                placeholder="AW123456789"
                value={formData.licenseNumber}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none bg-[#F3F3F5]"
                type="text"
              />
            </div>

            <div>
              <label className="text-sm text-black block mb-1">
                License State
              </label>
              <input
                name="licenseState"
                value={formData.licenseState}
                placeholder="Lagos"
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none bg-[#F3F3F5]"
                type="text"
              />
            </div>

            <div>
              <label className="text-sm text-black block mb-1">Date of Birth</label>
              <input
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none bg-[#F3F3F5]"
                type="date"
              />
            </div>

            <div className="gap-3 grid ">
              <button
                type="submit"
                className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition"
              >
                Sign Up
              </button>
              <button
                type="button"
                className="w-full flex items-center text-black justify-center gap-2 rounded-lg border py-1 font-medium hover:bg-gray-300 transition"
              >
                Skip for Now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
