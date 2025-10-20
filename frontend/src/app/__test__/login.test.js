const { loginUser } = require("../lib/loginUser");
const API_BASE_URL = "https://cap-api-v1.onrender.com/api";
//TEST FOR LOGIN API
describe("login", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.clearAllMocks();
  });
  it("logs user into app", async () => {
    const mockUser = {
      email: "olamide@gmail.com",
      password: "olami@1234",
    };
    const mockResponse = { message: "Login successful" };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(mockResponse),
    });
    const login = await loginUser(mockUser);
    expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/accounts/auth/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mockUser),
    });
    expect(login).toEqual(mockResponse);
  });
});

//TEST FOR CURRENT USER
