const API_BASE_URL = "https://cap-api-v1.onrender.com/api";

export const loginUser = async (credentials) => {
  try {
    console.log("Attempting login with:", credentials.email);

    const response = await fetch(`${API_BASE_URL}/accounts/auth/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    console.log("Login response status:", response.status);

    const responseText = await response.text();
    console.log("Login response text:", responseText);

    if (!response.ok) {
      let errorMessage = "Failed to login";
      try {
        const errorData = JSON.parse(responseText);
        errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.detail ||
          JSON.stringify(errorData);
      } catch (e) {
        errorMessage = responseText || `Server error: ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    const data = JSON.parse(responseText);

    if (data.access) {
      localStorage.setItem("accessToken", data.access);
    }
    if (data.refresh) {
      localStorage.setItem("refreshToken", data.refresh);
    }

    console.log("Login successful");
    return data;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem("refreshToken");

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await fetch(
      `${API_BASE_URL}/accounts/auth/token/refresh/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh: refreshToken }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Refresh token failed:", errorText);
      throw new Error("Failed to refresh token");
    }

    const data = await response.json();

    if (data.access) {
      localStorage.setItem("accessToken", data.access);
    }

    return data;
  } catch (error) {
    console.error("Error refreshing token:", error);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    throw error;
  }
};

export const logoutUser = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
};

export const getCurrentUser = async () => {
  try {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error("No access token");
    }

    const response = await fetch(`${API_BASE_URL}/accounts/profile/me/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        console.log("Token expired, attempting refresh...");
        try {
          await refreshAccessToken();

          const newToken = localStorage.getItem("accessToken");
          const retryResponse = await fetch(
            `${API_BASE_URL}/accounts/profile/me/`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${newToken}`,
              },
            }
          );

          if (!retryResponse.ok) {
            throw new Error("Failed to fetch user profile after token refresh");
          }

          return await retryResponse.json();
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError);
          throw new Error("Session expired. Please login again.");
        }
      }
      throw new Error("Failed to fetch user profile");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching current user profile:", error);
    throw error;
  }
};

export const registerUser = async (userData) => {
  try {
    console.log("Attempting registration with:", userData.email);

    const response = await fetch(`${API_BASE_URL}/accounts/auth/register/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    console.log("Registration response status:", response.status);

    const responseText = await response.text();
    console.log("Registration response text:", responseText);

    if (!response.ok) {
      let errorMessage = "Failed to register";
      try {
        const errorData = JSON.parse(responseText);
        errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.detail ||
          JSON.stringify(errorData);
      } catch (e) {
        errorMessage = responseText || `Server error: ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    const data = JSON.parse(responseText);

    if (data.access) {
      localStorage.setItem("accessToken", data.access);
    }
    if (data.refresh) {
      localStorage.setItem("refreshToken", data.refresh);
    }

    console.log("Registration successful");
    return data;
  } catch (error) {
    console.error("Error during registration:", error);
    throw error;
  }
};

export const updateUserProfile = async (profileData) => {
  try {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error("No access token");
    }

    const response = await fetch(
      `${API_BASE_URL}/accounts/profile/update-profile/`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to update profile");
    }

    return await response.json();
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
};

export const completeDriverInfo = async (driverData) => {
  try {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      throw new Error("No access token");
    }

    console.log("Sending driver data:", driverData);

    const response = await fetch(
      `${API_BASE_URL}/accounts/profile/complete-driver-info/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(driverData),
      }
    );

    console.log("Driver info response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log("Driver info error response:", errorText);

      let errorMessage = "Failed to save driver info";
      try {
        const errorData = JSON.parse(errorText);
        console.log("Parsed error data:", errorData);
        errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.detail ||
          JSON.stringify(errorData);
      } catch (e) {
        errorMessage = errorText || `Server error: ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log("Driver info saved successfully");
    return data;
  } catch (error) {
    console.error("Error saving driver info:", error);
    throw error;
  }
};

export const isAuthenticated = () => {
  return !!localStorage.getItem("accessToken");
};

export const getAccessToken = () => {
  return localStorage.getItem("accessToken");
};

export const getRefreshToken = () => {
  return localStorage.getItem("refreshToken");
};
