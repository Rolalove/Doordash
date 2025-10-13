import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";

export default function UserCard() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const fetchUser = async () => {
      // Fake API response delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const data = {
        name: "Jessica Davis",
        id: "#AM-24501",
        rewardPoints: 180,
        verified: true, // change to true to see blue card
      };
      setUser(data);
    };

    fetchUser();
  }, []);

  if (!user) {
    return (
      <div className="p-4 text-center bg-gray-100 rounded-xl text-gray-600">
        Loading user data...
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl p-4 w-full my-4 ${
        user.verified
          ? "bg-blue-50 border-blue-200"
          : "bg-amber-50 border border-amber-200"
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3
            className={`font-semibold ${
              user.verified ? "text-blue-900" : "text-amber-900"
            }`}
          >
            {user.name}
          </h3>
          <p
            className={`text-sm ${
              user.verified ? "text-blue-700" : "text-amber-700"
            }`}
          >
            ID: {user.id}
          </p>
        </div>

        {user.verified ? (
          <span className="flex items-center gap-1 bg-green-100 text-green-700 text-sm px-2 py-1 rounded-full">
            <CheckCircle size={14} /> Verified
          </span>
        ) : (
          <span className="flex items-center gap-1 bg-red-100 text-red-700 text-sm px-2 py-1 rounded-full">
            <XCircle size={14} /> Not Verified
          </span>
        )}
      </div>

      <hr className="my-3 border-gray-200" />

      {user.verified ? (
        <div className="flex justify-between text-blue-700">
          <span>Reward Points</span>
          <span className="font-semibold">+{user.rewardPoints}</span>
        </div>
      ) : (
        <div>
          <p className="text-amber-800 text-sm mb-3">
            Verify your account to unlock full booking access and earn reward
            points
          </p>
          <button className="bg-amber-600 text-white w-full py-2 rounded-md hover:bg-orange-600 transition">
            Verify Account
          </button>
        </div>
      )}
    </div>
  );
}
