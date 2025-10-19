
 export const registerUser = async (userData) => {
    try {
        //making the API request
      const response = await fetch("https://cap-api-v1.onrender.com/api/accounts/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      //this is where we parse the response
      const data = await response.json();
  
      //checking for errors
      if (!response.ok) {
        throw new Error(data.message || "Sign-up failed");
      }
  
      //returning data
      return data;

      //catching errors
    } catch (error) {
      console.error("❌ Error during registration:", error);
      throw error;
    }
  };
  