import { FaStar } from "react-icons/fa";

const CustomerReviews = () => {
  const reviews = [
    {
      id: 1,
      name: "John Doe",
      initials: "JD",
      rating: 5,
      date: "2 days ago",
      review:
        "Amazing car! Very clean and comfortable. The rental process was smooth and the staff was helpful.",
    },
    {
      id: 2,
      name: "Sarah Miller",
      initials: "SM",
      rating: 5,
      date: "1 week ago",
      review: "Perfect vehicle for my business trip. Highly recommend!",
    },
    {
      id: 3,
      name: "Chris Evans",
      initials: "CE",
      rating: 4,
      date: "2 weeks ago",
      review:
        "Good experience overall, though the pickup process could be faster.",
    },
  ];

  // Calculate average rating
  const avgRating =
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return (
    <div className="bg-white rounded-md p-6 shadow-sm max-w-3xl border border-gray-100">
      <h2 className="text-lg font-medium mb-2 text-black">Customer Reviews</h2>

      {/* Average Rating */}
      <div className="flex items-center gap-2 text-gray-700 mb-4">
        {[...Array(5)].map((_, i) => (
          <FaStar
            key={i}
            className={`${
              i < Math.round(avgRating) ? "text-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
        <span className="font-medium text-black">
          {avgRating.toFixed(1)} out of 5
        </span>
        <span className="text-gray-400 text-sm">
          ({reviews.length} reviews)
        </span>
      </div>

      {/* Individual Reviews */}
      <div className="space-y-6">
        {reviews.map((r) => (
          <div key={r.id} className="border-b last:border-none pb-4">
            {/* User Info */}
            <div className="flex items-start gap-3">
              <div className="bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center font-semibold text-gray-700">
                {r.initials}
              </div>
              <div>
                <p className="font-medium text-black">{r.name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={`${
                        i < r.rating ? "text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span>{r.date}</span>
                </div>
              </div>
            </div>

            {/* Review Text */}
            <p className="text-gray-600 mt-2">{r.review}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerReviews;
