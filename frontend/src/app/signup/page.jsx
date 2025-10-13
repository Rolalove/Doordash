// "use client";
// // imports for icons
// import { useState } from "react";
// import {
//   AiOutlineClose,
//   AiOutlineEye,
//   AiOutlineEyeInvisible,
// } from "react-icons/ai";
// import { IoMdArrowBack } from "react-icons/io";
// import { FaGoogle } from "react-icons/fa";

// export default function Signup() {

//   let fromInfo = {
//     firstInfo : 'personal info',
//     secondInfo : 'driver info',
//     repOne : 'Step 1 of 2',
//     repTwo : 'Step 2 of 2',
//     headOne : 'Welcome to Automate'
//   }
//   // multi step form logic
//   const [currentStep, setCurrentStep] = useState(1);

//   const handleNextForm = (e) => {
//     e.preventDefault();
//     setCurrentStep(currentStep + 1);
//   };

//   const handleGoingBackForm = () => {
//     setCurrentStep(currentStep - 1);
//   };

//   //form data for signup
//   const [formData, setFormData] = useState({
//     firstName: "",
//     surName: "",
//     email: "",
//     password: "",
//     licenseNumber: "",
//     licenseState: "",
//     dob: "", //dob is date of birth
//   });
//   const [showPassword, setShowPassword] = useState(false);

//     // handle change for all inputs
//     const handleChange = (e) => {
//       const { name, value } = e.target;
//       setFormData((prev) => ({ ...prev, [name]: value }));
//     };
//     //form submit
//     const handleNextStep = (e) => {
//       e.preventDefault();
//       const stepErrors = {};
//     }

//     if (currentStep === 1) {
//       if (!formData.firstName) stepErrors.firstName = "First name is required";
//       if (!formData.lastName) stepErrors.lastName = "Last name is required";
//       if (!formData.email) stepErrors.email = "Email is required";
//       if (!formData.password) stepErrors.password = "Password is required";
//     }

//     if (Object.keys(stepErrors).length > 0) {
//       setErrors(stepErrors);
//       return;
//     }

//     setErrors({});
//     setCurrentStep((prev) => prev + 1);
//   };
  

//   // progress bar logic
//   const totalform = 2;
//   const bar = (currentStep / totalform) * 100 + "%";

//   function backanddriverinfo() {
//     return(
//       <>
//         <div className=" flex  gap-2.5 align-top" onClick={handleGoingBackForm}> <IoMdArrowBack className="cursor-pointer" /> 
//         <div >Driver Information</div> 
//          </div>
//       </>
//     )
//   }

//   return (
//     <>
//       <div className="fixed inset-0 grid place-items-center bg-[#00000080] z-50 px-4 ">
//         <div className="w-full  max-w-sm rounded-lg shadow-lg p-6  bg-white">
//           <div className="flex justify-between">


//             <h2 className="text-2sm  text-black font-semibold mb-6 text-center">{currentStep - 1 ?   backanddriverinfo() : fromInfo.headOne }  </h2>
//             <div className="flex  hover:text-[#717182] ">
//               <AiOutlineClose />
//             </div>
//           </div>
//           <div className="flex justify-between text-sm text-[#404070] ">
//             <p> {currentStep - 1 ? fromInfo.repTwo : fromInfo.repOne}  </p>   
//              <p>  { currentStep - 1 ?  fromInfo.secondInfo : fromInfo.firstInfo} </p>{" "}
//             {/* <p> Step 1 of 2 </p> <p>  {fromInfo.firstInfo} </p>{" "} */}
//           </div>
//           <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
//           <div
//             className="bg-black h-2 rounded-full transition-all"
//             style={{ width:bar }}
//           ></div>
//         </div>

//           {/* (Form) Basic Information Section */}
//           {currentStep === 1 && (
//             <form className="grid gap-4" action=""  onSubmit={handleNextStep} >
//               <div className="flex gap-4">
//                 <div>
//                   <label className="text-sm text-black block mb-1">
//                     First Name
//                   </label>
//                   <input
//                     required
//                     value={formData.firstName}
//                     onChange={handleChange}
//                     placeholder="Lanre"
//                     type="text"
//                     className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                   />
//                 </div>

//                 <div>
//                   <label className="text-sm text-black block mb-1">
//                     Surname
//                   </label>
//                   <input
//                   value={formData.surName}
//                   onChange={handleChange}
//                     required
//                     placeholder="Thade"
//                     type="text"
//                     className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="text-sm text-black block mb-1">
//                   Email Address
//                 </label>
//                 <input 
//                 value={formData.email}
//                 onChange={handleChange}
//                   required
//                   placeholder="example@email.com"
//                   type="email"
//                   className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                 />
//               </div>

//               {/* Password */}
//               <div>
//                 <label className="text-sm font-bold text-black">
//                   Create Password
//                 </label>
//                 <div className="relative mt-1">
//                   <input
//                 required
//                     type={showPassword ? "text" : "password"}
//                     placeholder="Enter your password"
//                     className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm 
//                     focus:border-black focus:ring-1 focus:ring-black outline-none pr-10"
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute inset-y-0 right-3 flex items-center text-gray-400">
//                     {showPassword ? (
//                       <AiOutlineEyeInvisible size={20} />
//                     ) : (
//                       <AiOutlineEye size={20} />
//                     )}
//                   </button>
//                 </div>
//               </div>
//               <p className="  text-[#717182] text-xs ">8+ characters, 1 number</p>
//               <button
//                 onClick={handleNextForm}
//                 type=""
//                 className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition">
//                 contiune
//               </button>
//               <button
//             type="button"
//             className="w-full flex items-center text-black  justify-center gap-2 rounded-lg border py-1 font-medium hover:bg-gray-300 transition" >
//            <FaGoogle size={20} /> Continue with Google
//           </button>
//             </form>
//           )}

//           {/* license information and Driver Information */}

//           {currentStep === 2 && (
//             <form action="">
//               {/* actual liscence from */}
//               <div>
//               <label  className="text-sm text-black block mb-1" >License Number</label>
//                 <input 
//                 value={formData.licenseNumber}
//                 className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                 type="text" />
//               </div>
//               <div>
//               <label  className="text-sm text-black block mb-1">License State</label>
//                 <input 
//                 value={formData.licenseState}
//                 className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                 type="text" />
//               </div>
//               <div>
//               <label  className="text-sm text-black block mb-1">Date of birth</label>
//                 <input 
//                 value={formData.dob}
//                 className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
//                 type="date" />
                
//               </div>
            
//             <div className="gap-3">
//             <button
//                 onClick={handleNextForm}
//                 type=""
//                 className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition">
//                 Book your Automate
//               </button>
//               <button
//             type="button"
//             className="w-full flex items-center text-black  justify-center gap-2 rounded-lg border py-1 font-medium hover:bg-gray-300 transition" >
//             Skip for Now
//           </button>
//             </div>
//             </form>
//           )}
//         </div>
//       </div>
//     </>
//   );
// // }

// {
//   /* <p className=" text-gray-400">8+ characters, 1 number</p> */
// }


"use client";

import { useState } from "react";
import {
  AiOutlineClose,
  AiOutlineEye,
  AiOutlineEyeInvisible,
} from "react-icons/ai";
import { IoMdArrowBack } from "react-icons/io";
import { FaGoogle } from "react-icons/fa";

export default function Signup() {
  // text info
  const fromInfo = {
    firstInfo: "personal info",
    secondInfo: "driver info",
    repOne: "Step 1 of 2",
    repTwo: "Step 2 of 2",
    headOne: "Welcome to Automate",
  };

  // multi step form logic
  const [currentStep, setCurrentStep] = useState(1);

  const handleGoingBackForm = () => {
    setCurrentStep((prev) => prev - 1);
  };

  // form data for signup
  const [formData, setFormData] = useState({
    firstName: "",
    surName: "",
    email: "",
    password: "",
    licenseNumber: "",
    licenseState: "",
    dob: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // handle change for all inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // form submit / next step
  const handleNextStep = (e) => {
    e.preventDefault();
    const stepErrors = {};

    if (currentStep === 1) {
      if (!formData.firstName) stepErrors.firstName = "First name is required";
      if (!formData.surName) stepErrors.surName = "Surname is required";
      if (!formData.email) stepErrors.email = "Email is required";
      if (!formData.password) stepErrors.password = "Password is required";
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
    <div className="fixed inset-0 grid place-items-center bg-[#00000080] z-50 px-4 ">
      <div className="w-full max-w-sm rounded-lg shadow-lg p-6 bg-white">
        <div className="flex justify-between">
          <h2 className="text-2sm text-black font-semibold mb-6 text-center">
            {currentStep === 2 ? backanddriverinfo() : fromInfo.headOne}
          </h2>
          <div className="flex hover:text-[#717182] ">
            <AiOutlineClose />
          </div>
        </div>

        <div className="flex justify-between text-sm text-[#404070] ">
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

            {/* Password */}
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

            <p className="text-[#717182] text-xs ">
              8+ characters, 1 number
            </p>

            <button
              type="submit"
              className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition"
            >
              Continue
            </button>
            <button
              type="button"
              className="w-full flex items-center text-black justify-center gap-2 rounded-lg border py-1 font-medium hover:bg-gray-300 transition"
            >
              <FaGoogle size={20} /> Continue with Google
            </button>
          </form>
        )}

        {/* Step 2: Driver Information */}
        {currentStep === 2 && (
          <form onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="text-sm text-black block mb-1">
                License Number
              </label>
              <input
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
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
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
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
                className="w-full rounded-lg border border-gray-300 text-black px-3 py-2 text-sm focus:border-black focus:ring-1 focus:ring-black outline-none"
                type="date"
              />
            </div>

            <div className="gap-3 grid ">
              <button
                type="submit"
                className="mt-4 w-full cursor-pointer bg-black text-white py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition"
              >
                Book your Automate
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
