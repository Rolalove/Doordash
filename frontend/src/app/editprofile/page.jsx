"use client";
import { KeyRound } from "lucide-react";
import React, { useState } from "react";
import BackButton from "../components/ui/BackButton";

const EditProfile = () => {
  const [firstName, setFirstName] = useState("John");
  const [surName, setSurname] = useState("Doe");
  const [email, setEmail] = useState("johndoe@gmail.com");
  return (
    <>
      <BackButton />
      <div className="max-w-3xl mx-auto p-4 text-[#717182]">
        <h1 className="text-2xl text-black">Edit profile</h1>
        <p className="my-3">
          Complete your profile verification to unlock your account and earn 300
          reward points ⚡
        </p>
        <div className="bg-amber-50 px-6 py-3 rounded-md border border-amber-600">
          You're one step away from earning <br /> <b>300 reward points</b>{" "}
          <br /> ! Complete all fields below to verify your account.
        </div>
        {/* USER PERSONAL INFO*/}
        <div className="border border-black/10 p-5 mt-5 rounded-md">
          <h3 className="text-black text-lg">Personal info</h3>
          <p>Update your personal information and account details</p>
          {/* INPUT*/}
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
                  className="focus:ring-2 focus:ring-gray-400  bg-slate-100 py-1.5 outline-none pl-3 w-80 rounded"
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
                  className="focus:ring-2 focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-80 rounded"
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
              className="focus:ring-2 focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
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
          {/* INPUT*/}
          <form action="" className="mt-5 space-y-3">
            <label htmlFor="license-number">License Number</label> <br />
            <input
              type="text"
              placeholder="enter your drivers license number"
              className="focus:ring-2 focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
            />
            <label htmlFor="license-state">Licence State</label> <br />
            <input
              type="text"
              placeholder="e.g CA,NY,TX"
              className="focus:ring-2 focus:ring-gray-400  bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
            />
            <label htmlFor="dob">Date of Birth</label> <br />
            <input
              type="date"
              placeholder="10/10/1999"
              className="focus:ring-2 focus:ring-gray-400  bg-slate-100 py-1.5 outline-none pl-3 w-full rounded"
            />
          </form>
        </div>
        <div className="flex gap-5 mt-7">
          <button className="bg-gray-200 px-4 py-2 w-50 rounded-md cursor-pointer">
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
