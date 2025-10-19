const { createGuestReservation } = require("../lib/reservation");

describe("creates soft reservation", () => {
  //mock fetch module
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.clearAllMocks();
  });
  it("creates soft reservation for guest", async () => {
    //Mock data
    const mockReservation = {
      carId: 1,
      guestName: "Ola ola",
      guestEmail: "olanredev@gmail.com",
      guestPhone: "+234123456789",
      start_date: "10-20-20205",
      end_date: "10-21-20205",
      pickup_time: "10:00:00",
      return_time: "10:00:00",
    };
    //Mock response
    const mockResponseData = {
      success: true,
      message: "Reservation created successfully",
    };
    //Mock fetch
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(mockResponseData),
    });
    //Call function & check that it was posted successfully
    let makeReservation = await createGuestReservation(mockReservation);
    expect(fetch).toHaveBeenCalledWith(
      "https://cap-api-v1.onrender.com/api/reservations/guest/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockReservation),
      }
    );
    // Check that the result matches what the API returns
    expect(makeReservation).toEqual(mockResponseData);
  });

  // Mock failed fetch response
  it("throws an error when API returns a failure", async () => {
    const mockReservationData = { guestName: "John Doe" };
    const mockErrorResponse = { message: "Invalid data" };

    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      text: async () => JSON.stringify(mockErrorResponse), // still needed
    });

    await expect(createGuestReservation(mockReservationData)).rejects.toThrow(
      "Invalid data"
    );
  });
});
