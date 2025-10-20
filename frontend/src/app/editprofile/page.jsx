"use client";
import { KeyRound } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, updateUserProfile } from "../lib/loginUser";
import BackButton from "../components/ui/BackButton";

const EditProfile = () => {
  const queryClient = useQueryClient();
  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const [formData, setFormData] = useState({
    licenseNumber: "",
    licenseState: "",
    dob: "",
  });

  const hasDriverInfo =
    user?.profile?.drivers_license_number &&
    user?.profile?.drivers_license_state &&
    user?.profile?.date_of_birth;

  useEffect(() => {
    if (user?.profile) {
      setFormData({
        licenseNumber: user.profile.drivers_license_number || "",
        licenseState: user.profile.drivers_license_state || "",
        dob: user.profile.date_of_birth || "",
      });
    }
  }, [user]);

  const updateDriverInfoMutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      alert(
        "Driver info saved successfully! You earned 300 reward points! 🎉⚡"
      );
    },
    onError: (error) => {
      alert(error.message || "Failed to save driver info");
    },
  });

  const isFormValid =
    formData.licenseNumber.trim() &&
    formData.licenseState.trim() &&
    formData.dob.trim();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const driverInfoData = {
      drivers_license_number: formData.licenseNumber,
      drivers_license_state: formData.licenseState,
      date_of_birth: formData.dob,
    };

    updateDriverInfoMutation.mutate(driverInfoData);
  };

  const handleCancel = () => {
    if (user?.profile) {
      setFormData({
        licenseNumber: user.profile.drivers_license_number || "",
        licenseState: user.profile.drivers_license_state || "",
        dob: user.profile.date_of_birth || "",
      });
    }
  };

  if (isLoading) {
    return (
      <>
        <BackButton />
        <div className="w-full max-w-3xl mx-auto p-4 text-center">
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <BackButton />
        <div className="w-full max-w-3xl mx-auto p-4 text-center">
          <p className="text-red-600">
            Error loading profile. Please login again.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <BackButton />
      <div className="w-full max-w-3xl mx-auto p-4 text-[#717182]">
        <h1 className="text-2xl text-black">Edit profile</h1>
        <p className="my-3">
          {hasDriverInfo
            ? "View your profile information and account details"
            : "Complete your profile verification to unlock your account and earn 300 reward points ⚡"}
        </p>

        {hasDriverInfo ? (
          <div className="bg-[#D1FAE5] px-6 py-4 flex rounded-md border border-[#10B981]">
            <div>
              ✅ <b>Profile Verified!</b>
              <br />
              You've completed your driver verification and earned 300 reward
              points.
            </div>
          </div>
        ) : (
          <div className="bg-[#FFFBEB] px-6 py-3 flex rounded-md border border-[#FEE685]">
            ⚡
            <div>
              You're one step away from earning <br /> <b>300 reward points</b>
              <br />
              Complete all fields below to verify your account.
            </div>
          </div>
        )}

        <div className="border border-black/10 p-5 mt-5 rounded-md">
          <h3 className="text-black text-lg">Personal info</h3>
          <p>Update your personal information and account details</p>

          <div className="mt-5 text-black">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label htmlFor="first-name">First Name</label>
                <input
                  type="text"
                  value={user.first_name || ""}
                  disabled
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 max-w-80 w-full rounded opacity-60 cursor-not-allowed"
                />
              </div>
              <div>
                <label htmlFor="surname">Surname</label>
                <input
                  type="text"
                  value={user.last_name || ""}
                  disabled
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 max-w-80 w-full rounded opacity-60 cursor-not-allowed"
                />
              </div>
            </div>
            <label htmlFor="email">Email</label> <br />
            <input
              type="email"
              value={user.email || ""}
              disabled
              className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-[98%] rounded opacity-60 cursor-not-allowed"
            />
            {/* <button className="p-3 border border-gray-200 flex gap-2 rounded items-center mt-3 cursor-pointer hover:bg-gray-200">
              <KeyRound size={15} />
              Change password
            </button> */}
          </div>
        </div>

        <div className="border border-black/10 p-5 mt-5 rounded-md">
          <h3 className="text-black text-lg">Driver Info</h3>
          <p>Provide your driver's license information for verification</p>

          {hasDriverInfo ? (
            <div className="mt-5 space-y-3">
              <div>
                <label className="text-black" htmlFor="license-number">
                  License Number
                </label>
                <input
                  type="text"
                  value={user.profile.drivers_license_number}
                  disabled
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded opacity-60 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-black" htmlFor="license-state">
                  License State
                </label>
                <input
                  type="text"
                  value={user.profile.drivers_license_state}
                  disabled
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded opacity-60 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="text-black" htmlFor="dob">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={user.profile.date_of_birth}
                  disabled
                  className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded opacity-60 cursor-not-allowed"
                />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mt-5 space-y-3">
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
                    disabled={updateDriverInfoMutation.isPending}
                    className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded disabled:bg-gray-200"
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
                    disabled={updateDriverInfoMutation.isPending}
                    className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded disabled:bg-gray-200"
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
                    disabled={updateDriverInfoMutation.isPending}
                    className="focus:ring-2 profile-input focus:ring-gray-400 bg-slate-100 py-1.5 outline-none pl-3 w-full rounded disabled:bg-gray-200"
                  />
                </div>
              </div>

              <div className="flex gap-5 mt-7">
                <button
                  type="submit"
                  disabled={!isFormValid || updateDriverInfoMutation.isPending}
                  className={`px-4 py-2 w-50 rounded-md transition-colors ${
                    isFormValid && !updateDriverInfoMutation.isPending
                      ? "bg-gray-800 text-white hover:bg-black cursor-pointer"
                      : "bg-[#030213]/50 text-white cursor-not-allowed"
                  }`}
                >
                  {updateDriverInfoMutation.isPending
                    ? "Saving..."
                    : "Get 300⚡"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={updateDriverInfoMutation.isPending}
                  className="border border-black/10 px-4 py-2 cursor-pointer hover:bg-gray-100 disabled:bg-gray-200"
                >
                  Cancel
                </button>
              </div>

              <p className="text-center text-sm my-5">
                Fill out all fields to unlock the verification button
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default EditProfile;
