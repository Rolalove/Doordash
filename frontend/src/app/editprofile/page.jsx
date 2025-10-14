"use client";
import { KeyRound } from "lucide-react";
import React, { useState } from "react";
import BackButton from "../components/ui/BackButton";

const EditProfile = () => {
  const [firstName, setFirstName] = useState("John");
  const [surName, setSurname] = useState("Doe");
  const [email, setEmail] = useState("johndoe@gmail.com");

  const [formData, setFormData] = useState({
    licenseNumber: "",
    licenseState: "",
    dob: "",
  });

  const isFormValid =
    formData.licenseNumber.trim() &&
    formData.licenseState.trim() &&
    formData.dob.trim();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  return (
    <>
      <BackButton />
      <div className="w-full max-w-3xl mx-auto p-4 text-[#717182]">
        <h1 className="text-2xl text-black">Edit profile</h1>
        <p className="my-3">
          Complete your profile verification to unlock your account and earn 300
          reward points ⚡
        </p>
        <div className="bg-[#FFFBEB] px-6 py-3 flex rounded-md border border-[#FEE685]">
          ⚡
          <div>
            You're one step away from earning <br /> <b>300 reward points</b>
            <br />
            Complete all fields below to verify your account.
          </div>
        </div>
        {/* USER PERSONAL INFO*/}
        <div className="border border-black/10 p-5 mt-5 rounded-md">
          <h3 className="text-black text-lg">Personal info</h3>
          <p>Update your personal information and account details</p>

          <form action="" className="mt-5 text-black">
            <div className="grid grid-cols-2 gap-5 ">
              <div>
                <label htmlFor="first-name">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                  }}
                  className="focus:ring-2 profile-input focus:ring-gray-400  bg-slate-100 py-1.5 outline-none pl-3 max-w-80 w-full rounded"
                />
              </div>
              <div>
                <label htmlFor="surname">Surname</label>
                <input
                  type="text"
                  value={surName}
                  onChange={(e) => {
                    setSurname(e.target.value);
                  }}
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 max-ww-80 w-full rounded"
                />
              </div>
            </div>
            <label htmlFor="email">Email</label> <br />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-[98%] rounded"
            />
            <button className=" p-3 border border-gray-200 flex gap-2 rounded items-center mt-3 cursor-pointer hover:bg-gray-200">
              <KeyRound size={15} />
              Change password
            </button>
          </form>
        </div>
        {/* USER DRIVER INFOR */}
        <div className="border border-black/10 p-5 mt-5 rounded-md">
          <h3 className="text-black text-lg">Driver Info</h3>
          <p>Provide your driver's license information for verification</p>

          <form action="" className="mt-5 space-y-3">
            <div>
              <label className="text-black" htmlFor="license-number">
                License Number
              </label>
              <input
                type="text"
                name="licenseNumber"
                placeholder="Enter your driver's license number"
                value={formData.licenseNumber}
                onChange={handleChange}
                className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
              />
            </div>

            <div>
              <label className="text-black" htmlFor="license-state">
                License State
              </label>
              <input
                type="text"
                name="licenseState"
                placeholder="e.g CA, NY, TX"
                value={formData.licenseState}
                onChange={handleChange}
                className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
              />
            </div>

            <div>
              <label className="text-black" htmlFor="dob">
                Date of Birth
              </label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
              />
            </div>
          </form>
        </div>
        <div className="flex gap-5 mt-7">
          <button
            disabled={!isFormValid}
            className={`px-4 py-2 w-50 rounded-md transition-colors ${
              isFormValid
                ? "bg-gray-800 text-white hover:bg-black cursor-pointer"
                : "bg-[#030213]/50 text-white cursor-not-allowed"
            }`}
          >
            Get 300⚡
          </button>
          <button className="border border-black/10 px-4 py-2 cursor-pointer">
            Cancel
          </button>
        </div>
        <p className="text-center text-sm my-5">
          Fill out all fields to unlock the verification button
        </p>
      </div>
    </>
  );
};

export default EditProfile;
