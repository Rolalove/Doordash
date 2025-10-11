export async function getCars() {
  const response = await fetch("https://cap-api-v1.onrender.com/api/cars", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch cars");
  }

  const data = await response.json();
  // console.log("API response data:", data);
  // console.log("Fetched cars:", data);
  return data;
}

export async function getCar(id) {
  const response = await fetch(
    `https://cap-api-v1.onrender.com/api/cars/${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch car");
  }

  const data = await response.json();
  // console.log("Fetched car:", data);
  return data;
}
