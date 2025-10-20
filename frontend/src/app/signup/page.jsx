"use client";
import { useState } from "react";
import {
  AiOutlineClose,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import { IoMdArrowBack } from "react-icons/io";
import { registerUser, completeDriverInfo } from "../lib/loginUser";

export default function Signup({ onClose }) {
  const fromInfo = {
    firstInfo: "Personal info",
    secondInfo: "driver info",
    repOne: "Step 1 of 2",
    repTwo: "Step 2 of 2",
    headOne: "Welcome to Automate",
  };

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    surName: "",
    email: "",
    password: "",
    password_confirm: "",
    licenseNumber: "",
    licenseState: "",
    dob: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    const newErrors = { ...errors };

    if (name === "firstName") {
      if (!value) {
        newErrors.firstName = "First name is required";
      } else {
        delete newErrors.firstName;
      }
    }

    if (name === "surName") {
      if (!value) {
        newErrors.surName = "Surname is required";
      } else {
        delete newErrors.surName;
      }
    }

    if (name === "email") {
      if (!value) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        newErrors.email = "Invalid email format";
      } else {
        delete newErrors.email;
      }
    }

    if (name === "password") {
      const errors_list = [];
      if (value.length < 8) {
        errors_list.push("8+ characters");
      }
      if (!/\d/.test(value)) {
        errors_list.push("1 number");
      }
      if (errors_list.length > 0) {
        newErrors.password = `Password needs: ${errors_list.join(", ")}`;
      } else {
        delete newErrors.password;
      }
    }

    if (name === "password_confirm") {
      if (!value) {
        newErrors.password_confirm = "Please confirm your password";
      } else if (value !== formData.password) {
        newErrors.password_confirm = "Passwords do not match";
      } else {
        delete newErrors.password_confirm;
      }
    }

    if (name === "dob") {
      if (value) {
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          age--;
        }
        if (age < 18) {
          newErrors.dob = "You must be at least 18 years old";
        } else {
          delete newErrors.dob;
        }
      }
    }

    setErrors(newErrors);
  };

  const handleGoingBackForm = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    const stepErrors = {};

    if (currentStep === 1) {
      if (!formData.firstName) stepErrors.firstName = "First name is required";
      if (!formData.surName) stepErrors.surName = "Surname is required";
      if (!formData.email) stepErrors.email = "Email is required";
      if (!formData.password) stepErrors.password = "Password is required";
      if (formData.password.length < 8)
        stepErrors.password = "Password must be at least 8 characters";
      if (!formData.password_confirm)
        stepErrors.password_confirm = "Please confirm your password";
      if (formData.password !== formData.password_confirm)
        stepErrors.password_confirm = "Passwords do not match";
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    setErrors({});
    setApiError("");
    setCurrentStep((prev) => prev + 1);
  };

  const handleSkipDriverInfo = async () => {
    setIsLoading(true);
    setApiError("");

    try {
      const userData = {
        first_name: formData.firstName,
        last_name: formData.surName,
        email: formData.email,
        password: formData.password,
        password_confirm: formData.password_confirm,
      };

      const response = await registerUser(userData);
      console.log("Registration successful:", response);

      onClose();
    } catch (error) {
      setApiError(error.message || "Registration failed. Please try again.");
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setApiError("");

    try {
      if (formData.licenseNumber || formData.licenseState || formData.dob) {
        if (
          !formData.licenseNumber ||
          !formData.licenseState ||
          !formData.dob
        ) {
          setApiError("Please fill in all driver information fields or skip");
          setIsLoading(false);
          return;
        }

        if (!/^[A-Z]{2}[0-9]{9}$/.test(formData.licenseNumber)) {
          setApiError(
            "License number must be 2 letters + 9 digits (e.g., AW123456789)"
          );
          setIsLoading(false);
          return;
        }
      }

      const userData = {
        first_name: formData.firstName,
        last_name: formData.surName,
        email: formData.email,
        password: formData.password,
        password_confirm: formData.password_confirm,
      };

      const response = await registerUser(userData);
      console.log("Registration successful:", response);

      if (formData.licenseNumber && formData.licenseState && formData.dob) {
        try {
          const driverData = {
            drivers_license_number: formData.licenseNumber,
            drivers_license_state: formData.licenseState,
            date_of_birth: formData.dob,
          };

          const driverResponse = await completeDriverInfo(driverData);
          console.log("Driver info saved:", driverResponse);
        } catch (driverError) {
          console.error("Driver info error:", driverError);
          console.log("Continuing without driver info");
        }
      }

      onClose();
    } catch (error) {
      setApiError(error.message || "Registration failed. Please try again.");
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  };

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
    <div className="fixed inset-0 grid place-items-center bg-[#00000080] z-50 px-4 ">
      <div className="w-full max-w-sm rounded-lg shadow-lg p-6 bg-white overflow-y-auto">
        <div className="flex justify-between">
          <h2 className="text-2sm text-black font-semibold mb-6 text-center">
            {currentStep === 2 ? backanddriverinfo() : fromInfo.headOne}
          </h2>
          <div
            className="flex hover:text-[#717182] cursor-pointer"
            onClick={onClose}
          >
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

        {apiError && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
            {apiError}
          </div>
        )}

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <form className="grid gap-4" onSubmit={handleNextStep}>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-sm text-black block mb-1">
                  First Name
                </label>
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

              <div className="flex-1">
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
              <label className="text-sm text-black block mb-1">
                Email Address
              </label>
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

            <div>
              <label className="text-sm font-bold text-black">
                Create Password
              </label>
              <div className="relative mt-1">
                <input
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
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
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-bold text-black">
                Confirm Password
              </label>
              <div className="relative mt-1">
                <input
                  required
                  name="password_confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none pr-10"
                />
              </div>
              {errors.password_confirm && (
                <p className="text-xs text-red-500">
                  {errors.password_confirm}
                </p>
              )}
            </div>

            <p className="text-[#717182] text-xs ">8+ characters, 1 number</p>

            <button
              type="submit"
              className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition"
            >
              Continue
            </button>
          </form>
        )}

        {/* Step 2: Driver Information */}
        {currentStep === 2 && (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <div>
                <label className="text-sm text-black block mb-1">
                  License Number
                </label>
                <input
                  name="licenseNumber"
                  placeholder="AW123456789"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  pattern="[A-Z]{2}[0-9]{9}"
                  title="Format: 2 letters followed by 9 digits (e.g., AW123456789)"
                  className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none bg-[#F3F3F5]"
                  type="text"
                  maxLength="11"
                />
                <p className="text-[#717182] text-xs mt-1">
                  Format: 2 letters + 9 digits (e.g., AW123456789)
                </p>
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
                <label className="text-sm text-black block mb-1">
                  Date of Birth
                </label>
                <input
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none bg-[#F3F3F5]"
                  type="date"
                />
              </div>
            </div>

            <div className="gap-3 grid mt-4">
              <button
                type="submit"
                disabled={isLoading || Object.keys(errors).length > 0}
                className="w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition disabled:bg-gray-500 disabled:cursor-not-allowed"
              >
                {isLoading ? "Creating account..." : "Book your Automate"}
              </button>

              {Object.keys(errors).length > 0 && (
                <div className="p-3 bg-yellow-100 border border-yellow-400 rounded-lg text-yellow-800 text-xs">
                  <p className="font-semibold mb-1">
                    Please fix the following:
                  </p>
                  {errors.dob && <p>• {errors.dob}</p>}
                  {errors.licenseNumber && <p>• {errors.licenseNumber}</p>}
                  {Object.keys(errors).map((key) =>
                    !["dob", "licenseNumber"].includes(key) && errors[key] ? (
                      <p key={key}>• {errors[key]}</p>
                    ) : null
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleSkipDriverInfo}
                disabled={isLoading}
                className="w-full flex items-center text-black justify-center gap-2 rounded-lg border py-2 font-medium hover:bg-gray-300 transition disabled:bg-gray-500 disabled:text-gray-400"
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
