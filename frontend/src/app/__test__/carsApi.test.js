const { getCars, getCar, searchCars } = require("../lib/cars");
describe("getCars", () => {
  //mock fetch module
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.clearAllMocks();
  });

  //Mock successful fetch from API
  it("returns list of all cars", async () => {
    //mock expected data
    const mockCars = {
      id: 1,
      make: "Mercedes-Benz",
      model: "E-Class",
      year: 2024,
      car_type: "SEDAN",
      price_per_day: "80000.00",
      status: "AVAILABLE",
      primary_photo: null,
      seats: 5,
      transmission: "AUTOMATIC",
      fuel_type: "GASOLINE",
      owner_name: "Automate Seven",
      city: "Victoria Island",
      state: "Lagos",
      pickup_address: "23 Akin Adesola Street, Victoria Island",
    };
    //Arrange the test
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValueOnce(mockCars),
    });
    //Await api call
    let data = await getCars();
    console.log("test data ", data);
    // assert expected result

    expect(data).toEqual(mockCars);
    expect(fetch).toHaveBeenCalledWith(
      "https://cap-api-v1.onrender.com/api/cars",
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }
    );
  });

  // Mock failed fetch
  it("throws an error when the API call fails", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
    });

    await expect(getCars()).rejects.toThrow("Failed to fetch cars");
  });
});
