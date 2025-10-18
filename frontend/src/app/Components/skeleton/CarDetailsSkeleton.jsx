export const CarDetailsSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Title skeleton */}
      <div>
        <div className="h-9 bg-gray-200 rounded w-2/3 mb-2"></div>

        {/* Rating and location skeleton */}
        <div className="flex gap-3 items-center mb-3">
          <div className="h-4 bg-gray-200 rounded w-32"></div>
          <div className="h-4 bg-gray-200 rounded w-24"></div>
        </div>

        {/* Gallery skeleton */}
        <div className="w-full h-96 bg-gray-200 rounded-xl mb-4"></div>

        {/* CarTag skeleton */}
        <div className="border border-[#0000001A] rounded-xl p-6 mb-4">
          <div className="grid grid-cols-2 gap-4 lg:flex justify-between">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-12 h-12 bg-gray-200 rounded-xl flex-shrink-0"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TabList skeleton */}
        <div className="space-y-4">
          <div className="flex gap-4 border-b border-gray-200 pb-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-gray-200 rounded w-24"></div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/5"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CarDetailsSkeleton;
