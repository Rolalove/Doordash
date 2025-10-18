export const BookingPaymentSkeleton = () => {
  return (
    <div className="border border-[#E5E5E5] rounded-xl animate-pulse">
      <div className="p-6 pb-4">
        <div className="flex items-baseline gap-1">
          <div className="h-9 bg-gray-200 rounded w-32"></div>
          <div className="h-4 bg-gray-200 rounded w-12"></div>
        </div>
      </div>

      <div className="px-6 pb-6 space-y-4">
        {/* Pickup Location skeleton */}
        <div>
          <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
          <div className="h-12 bg-gray-200 rounded-lg"></div>
        </div>

        {/* Date fields skeleton */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
          </div>
        </div>

        {/* Pickup Time skeleton */}
        <div>
          <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
          <div className="h-12 bg-gray-200 rounded-lg"></div>
        </div>

        {/* Price breakdown skeleton */}
        <div className="space-y-3 pt-2">
          <div className="flex justify-between">
            <div className="h-4 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-20"></div>
          </div>
          <div className="border-t border-gray-200 pt-3 flex justify-between">
            <div className="h-5 bg-gray-200 rounded w-16"></div>
            <div className="h-6 bg-gray-200 rounded w-24"></div>
          </div>
        </div>

        {/* Button skeleton */}
        <div className="space-y-2 pt-2">
          <div className="h-12 bg-gray-200 rounded-lg"></div>
          <div className="h-3 bg-gray-200 rounded w-40 mx-auto"></div>
        </div>
      </div>
    </div>
  );
};
