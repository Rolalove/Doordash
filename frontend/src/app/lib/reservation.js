const API_BASE_URL = "https://cap-api-v1.onrender.com/api";

export const createGuestReservation = async (reservationData) => {
  try {
    console.log("Sending reservation data:", reservationData);

    const response = await fetch(`${API_BASE_URL}/reservations/guest/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(reservationData),
    });

    console.log("Response status:", response.status);

    const responseText = await response.text();
    console.log("Response text:", responseText);

    if (!response.ok) {
      let errorMessage = "Failed to create reservation";
      try {
        const errorData = JSON.parse(responseText);
        errorMessage =
          errorData.message || errorData.error || JSON.stringify(errorData);
      } catch (e) {
        errorMessage = responseText || `Server error: ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    return JSON.parse(responseText);
  } catch (error) {
    console.error("Error creating reservation:", error);
    throw error;
  }
};
