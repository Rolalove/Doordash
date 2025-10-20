// lib/guestReservations.js

const GUEST_RESERVATIONS_KEY = "guest_reservations";
const EXPIRY_HOURS = 48;

/**
 * Save a guest reservation to localStorage
 */
export const saveGuestReservation = (reservationData) => {
  try {
    const reservations = getGuestReservations();

    const newReservation = {
      ...reservationData,
      id: `guest_${Date.now()}`,
      reservation_type: "SOFT",
      created_at: new Date().toISOString(),
      expires_at: new Date(
        Date.now() + EXPIRY_HOURS * 60 * 60 * 1000
      ).toISOString(),
      is_guest: true,
    };

    reservations.push(newReservation);

    // Store in localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem(
        GUEST_RESERVATIONS_KEY,
        JSON.stringify(reservations)
      );
    }

    return newReservation;
  } catch (error) {
    console.error("Error saving guest reservation:", error);
    return null;
  }
};

/**
 * Get all guest reservations with expiry check
 */
export const getGuestReservations = () => {
  try {
    if (typeof window === "undefined") return [];

    const stored = localStorage.getItem(GUEST_RESERVATIONS_KEY);
    const reservations = stored ? JSON.parse(stored) : [];
    const now = new Date();

    // Filter out expired reservations and mark soon-to-expire ones
    const validReservations = reservations.map((reservation) => {
      const expiresAt = new Date(reservation.expires_at);
      const isExpired = now > expiresAt;
      const timeRemaining = expiresAt - now;

      // Calculate time remaining
      const hours = Math.floor(timeRemaining / (1000 * 60 * 60));
      const minutes = Math.floor(
        (timeRemaining % (1000 * 60 * 60)) / (1000 * 60)
      );

      let timeRemainingFormatted = "";
      if (hours > 0) {
        timeRemainingFormatted = `${hours}h ${minutes}m`;
      } else if (minutes > 0) {
        timeRemainingFormatted = `${minutes}m`;
      } else if (!isExpired) {
        timeRemainingFormatted = "Less than 1 minute";
      }

      return {
        ...reservation,
        is_expired: isExpired,
        time_remaining_formatted: isExpired ? null : timeRemainingFormatted,
        reservation_type: isExpired
          ? "CANCELLED"
          : reservation.reservation_type,
      };
    });

    // Update localStorage with non-expired reservations only
    const nonExpired = validReservations.filter((r) => !r.is_expired);
    if (nonExpired.length !== reservations.length) {
      localStorage.setItem(GUEST_RESERVATIONS_KEY, JSON.stringify(nonExpired));
    }

    return validReservations;
  } catch (error) {
    console.error("Error getting guest reservations:", error);
    return [];
  }
};

/**
 * Delete a specific guest reservation
 */
export const deleteGuestReservation = (reservationId) => {
  try {
    const reservations = getGuestReservations();
    const filtered = reservations.filter((r) => r.id !== reservationId);

    if (typeof window !== "undefined") {
      localStorage.setItem(GUEST_RESERVATIONS_KEY, JSON.stringify(filtered));
    }

    return true;
  } catch (error) {
    console.error("Error deleting guest reservation:", error);
    return false;
  }
};

/**
 * Clear all guest reservations
 */
export const clearGuestReservations = () => {
  try {
    if (typeof window !== "undefined") {
      localStorage.removeItem(GUEST_RESERVATIONS_KEY);
    }
    return true;
  } catch (error) {
    console.error("Error clearing guest reservations:", error);
    return false;
  }
};

/**
 * Get count of active guest reservations
 */
export const getGuestReservationCount = () => {
  const reservations = getGuestReservations();
  return reservations.filter((r) => !r.is_expired).length;
};

/**
 * Initialize guest reservation cleanup on app load
 * Call this in your root layout or app component
 */
export const initGuestReservationCleanup = () => {
  if (typeof window === "undefined") return;

  // Initial cleanup
  getGuestReservations();

  // Set up periodic cleanup every 5 minutes
  const cleanupInterval = setInterval(() => {
    getGuestReservations();
  }, 5 * 60 * 1000);

  // Cleanup on page unload
  window.addEventListener("beforeunload", () => {
    clearInterval(cleanupInterval);
  });
};

/**
 * Convert guest reservation to user reservation after login
 * This should be called after successful login
 */
export const migrateGuestReservationsToUser = async (userId) => {
  try {
    const guestReservations = getGuestReservations();

    if (guestReservations.length === 0) return { success: true, count: 0 };

    // Send guest reservations to backend to convert to user reservations
    const response = await fetch("/api/reservations/migrate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        reservations: guestReservations.filter((r) => !r.is_expired),
        user_id: userId,
      }),
    });

    if (response.ok) {
      // Clear guest reservations after successful migration
      clearGuestReservations();
      return { success: true, count: guestReservations.length };
    }

    return { success: false, error: "Migration failed" };
  } catch (error) {
    console.error("Error migrating guest reservations:", error);
    return { success: false, error: error.message };
  }
};
