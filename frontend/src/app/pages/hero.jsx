export default function Hero() {
  return (
    <section className="relative bg-[url('/img/hero-img.jpg')] bg-cover bg-center bg-no-repeat min-h-[600px] flex items-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* Content */}
      <div className="relative container mx-auto px-6 py-5 flex flex-col gap-10 md:flex-row md:justify-between items-center">
        {/* Left content */}
        <div className="text-white space-y-6">
          <div className="flex items-center space-x-2 text-sm text-gray-200">
            <img
              src="/icons/location.svg"
              alt="location icon"
              className="inline"
            />
            <span>Los Angeles, CA</span>
            <button className="underline cursor-pointer">Change city</button>
          </div>

          <h1 className="text-5xl font-bold leading-tight md:w-md">
            Your Perfect Ride Awaits
          </h1>

          <p className="text-lg text-gray-200 max-w-xl">
            Find your AutoMate with our seamless car rental experience. From
            compact cars to luxury SUVs.
          </p>

          {/* Reviews with Example avatars */}
          <div className="flex flex-col items-start gap-3 md:flex-row md:items-center">
            <div className="flex -space-x-2">
              <span className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs border border-white font-bold text-white">
                JD
              </span>
              <span className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs border border-white font-bold text-white">
                SA
              </span>
              <span className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-xs border border-white font-bold text-white">
                MK
              </span>
              <span className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center text-xs border border-white font-bold text-white">
                LR
              </span>
              <span className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-xs border border-white font-bold text-white">
                TC
              </span>
            </div>
            <p className="flex gap-1 items-center text-[#FF8904] font-semibold">
              <img src="/icons/star.svg" alt="star icon" /> 4.95
              <span className="ml-2 text-gray-400 text-sm font-normal">
                Trusted by 1000+ customers.
              </span>
            </p>
          </div>
        </div>

        {/* Right content: form */}
        <div className="bg-gray-100 rounded-2xl shadow-lg p-6 space-y-4 max-w-md w-full text-black">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-black">
              ●
            </span>
            <input
              type="text"
              placeholder="Pickup location"
              className="w-full pl-8 pr-3 py-3 rounded-lg focus:outline-gray-400 bg-[#F9FAFB] focus:ring-2 focus:ring-gray-400"
            />
          </div>
          {/* Dropoff Location */}
          <div className="relative mt-3">
            <img
              src="/icons/Icon.svg"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-black"
            />

            <input
              type="text"
              placeholder="Dropoff location"
              className="w-full pl-8 pr-3 py-3 rounded-lg focus:outline-gray-400 bg-[#F9FAFB] focus:ring-2 focus:ring-gray-400"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4 text-black">
            <div className="flex flex-col">
              <label htmlFor="date" className="text-gray-500 text-sm mb-1">
                Date
              </label>
              <input
                type="date"
                name="date"
                className="w-full rounded-lg p-3 text-sm bg-[#F9FAFB]"
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="time" className="text-gray-500 text-sm mb-1">
                Time
              </label>
              <input
                type="time"
                name="time"
                className="w-full rounded-lg p-3 text-sm bg-[#F9FAFB]"
              />
            </div>
          </div>

          {/* Button */}
          <button className="w-full bg-black text-white rounded-lg py-3 font-light cursor-pointer">
            See prices
          </button>
          <p className="text-sm text-center text-blue-600 mt-2">
            Log in to see your recent activity
          </p>
        </div>
      </div>
    </section>
  );
}
