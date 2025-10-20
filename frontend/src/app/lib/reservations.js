import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser, refreshAccessToken } from "./loginUser";

const API_BASE_URL = "https://cap-api-v1.onrender.com/api";

export const useReservations = () => {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    if (isClient) {
      setHasToken(!!localStorage.getItem("accessToken"));
    }
  }, [isClient]);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    enabled: isClient && hasToken,
  });

  const {
    data: reservationsData = [],
    isLoading: reservationsLoading,
    error: reservationsError,
  } = useQuery({
    queryKey: ["reservations"],
    queryFn: async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        throw new Error("No authentication token found");
      }

      let response = await fetch(`${API_BASE_URL}/reservations/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        try {
          await refreshAccessToken();
          const newToken = localStorage.getItem("accessToken");

          response = await fetch(`${API_BASE_URL}/reservations/`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${newToken}`,
            },
          });
        } catch (refreshError) {
          throw new Error("Session expired. Please login again.");
        }
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch reservations: ${response.status}`);
      }

      const data = await response.json();
      console.log("Reservations API response:", data);
      return data.results;
    },
    enabled: isClient && hasToken && !!user,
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
