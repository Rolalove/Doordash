import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getCurrentUser } from "./loginUser";

const API_BASE_URL = "https://cap-api-v1.onrender.com/api";

export const useReservations = () => {
  const router = useRouter();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });

  const {
    data: reservationsData = [],
    isLoading: reservationsLoading,
    error: reservationsError,
  } = useQuery({
    queryKey: ["reservations"],
    queryFn: async () => {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/reservations/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch reservations: ${response.status}`);
      }

      const data = await response.json();
      return data.reservations || data || [];
    },
    enabled: !!user,
  });

  const isLoggedin = !!user;
  const loading = userLoading || reservationsLoading;
  const reservations = reservationsData || [];
  useEffect(() => {
    if (!userLoading && !isLoggedin) {
      router.push("/");
    }
  }, [userLoading, isLoggedin, router]);

  return {
    reservations,
    loading,
    error: reservationsError,
    isLoggedin,
    user,
  };
};
