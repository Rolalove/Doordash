export const CarCardSkeleton = () => {
  return (
    <div className="bg-white border border-[#0000001A] rounded-lg overflow-hidden animate-pulse">
      {/* Image skeleton */}
      <div className="w-full h-48 bg-gray-200" />

      <div className="p-4">
        {/* Title skeleton */}
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />

        {/* Details skeleton */}
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
        </div>

        {/* Price skeleton */}
        <div className="flex justify-between items-center pt-3 border-t border-[#0000001A]">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-10 bg-gray-200 rounded w-24" />
        </div>
      </div>
    </div>
  );
};
