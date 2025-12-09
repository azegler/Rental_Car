import axios from "axios";

const API_URL = "http://localhost:5000/api";
export const fetchCars = async () => {
  try {
    const response = await axios.get(`${API_URL}/cars`);
    return response.data;
  } catch (error) {
    console.error("Błąd przy pobieraniu samochodów:", error);
    throw error;
  }
};

export const fetchCarById = async (carId) => {
  try {
    const response = await fetch(`http://localhost:5000/api/cars/${carId}`);

    if (!response.ok) {
      throw new Error(`Błąd serwera: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Błąd podczas pobierania szczegółów samochodu:", error);
    return { status: "error", message: error.message };
  }
};

export const fetchReservations = async () => {
  try {
    const response = await axios.get("http://localhost:5000/api/reservations", {
      withCredentials: true,
    });

    console.log("Dane z serwera:", response.data);

    return response.data.data && response.data.data.length > 0
      ? response.data
      : { data: [] };
  } catch (err) {
    console.error("Błąd podczas pobierania rezerwacji:", err);
    return { data: [] };
  }
};
