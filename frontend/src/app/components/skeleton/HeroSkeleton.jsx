export function HeroSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar Skeleton */}
      <nav className="hidden lg:block sticky top-0 z-100 bg-white p-4 text-black">
        <div className="flex items-center justify-between px-10">
          {/* Logo */}
          <div className="h-8 w-32 bg-gray-300 rounded animate-pulse"></div>

          {/* Nav Links */}
          <div className="flex gap-10">
            <div className="h-5 w-24 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-5 w-24 bg-gray-300 rounded animate-pulse"></div>
          </div>

          {/* Login/User Button */}
          <div className="h-10 w-32 bg-gray-800 rounded animate-pulse"></div>
        </div>
      </nav>

      {/* Hero Section Skeleton */}
      <section className="relative bg-gray-300 bg-cover bg-center bg-no-repeat min-h-[600px] flex items-center">
        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative container mx-auto px-6 py-5 flex flex-col gap-10 lg:flex-row lg:justify-between items-center">
          {/* Left Content */}
          <div className="text-white space-y-6 w-full lg:w-1/2">
            {/* Location */}
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-gray-400 rounded-full animate-pulse"></div>
              <div className="h-4 w-20 bg-gray-400 rounded animate-pulse"></div>
            </div>

            {/* Hero Title */}
            <div className="space-y-3">
              <div className="h-10 w-full bg-gray-400 rounded animate-pulse"></div>
              <div className="h-10 w-2/3 bg-gray-400 rounded animate-pulse"></div>
            </div>

            {/* Description */}
            <div className="space-y-2 max-w-lg">
              <div className="h-5 w-full bg-gray-400 rounded animate-pulse"></div>
              <div className="h-5 w-5/6 bg-gray-400 rounded animate-pulse"></div>
            </div>

            {/* Reviews Section */}
            <div className="flex flex-col items-start gap-3 md:flex-row md:items-center">
              <div className="h-12 w-32 bg-gray-400 rounded animate-pulse"></div>
              <div className="flex gap-2 items-center">
                <div className="h-5 w-24 bg-gray-400 rounded animate-pulse"></div>
                <div className="h-4 w-48 bg-gray-400 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Right Content: Search Form */}
          <div className="bg-gray-100 rounded-2xl shadow-lg p-6 space-y-4 w-full max-w-md">
            {/* Car Type Select */}
            <div className="space-y-2">
              <div className="h-10 bg-gray-300 rounded-lg animate-pulse"></div>
            </div>

            {/* Location Select */}
            <div className="space-y-2">
              <div className="h-10 bg-gray-300 rounded-lg animate-pulse"></div>
            </div>

            {/* Search Button */}
            <div className="h-12 bg-gray-400 rounded-lg animate-pulse"></div>

            {/* Login Link */}
            <div className="h-4 w-40 mx-auto bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
