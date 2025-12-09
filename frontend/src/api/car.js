import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const fetchCars = async () => {
  try {
    const response = await axios.get(`${API_URL}/cars`, {
      withCredentials: true,
    });
    return response.data.data;
  } catch (error) {
    console.error("Błąd podczas pobierania samochodów:", error);
    throw error;
  }
};

export const addCar = async (carData, imageFile) => {
  try {
    const formData = new FormData();
    formData.append("make", carData.make);
    formData.append("model", carData.model);
    formData.append("year", carData.year);
    formData.append("color", carData.color);
    formData.append("fuelType", carData.fuelType);
    formData.append("engineCapacity", carData.engineCapacity);
    formData.append("rentalPrice", carData.rentalPrice);
    if (imageFile) {
      formData.append("carImage", imageFile);
    }

    const response = await axios.post(`${API_URL}/cars`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    console.error("Error while adding car:", error);
    throw error;
  }
};

export const deleteCar = async (carId) => {
  try {
    const response = await axios.delete(`${API_URL}/cars/${carId}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error("Błąd podczas usuwania samochodu:", error);
    throw error;
  }
};

export const updateCar = async (carId, carData, imageFile) => {
  try {
    const formData = new FormData();
    formData.append("make", carData.make);
    formData.append("model", carData.model);
    formData.append("year", carData.year);
    formData.append("color", carData.color);
    formData.append("fuelType", carData.fuelType);
    formData.append("engineCapacity", carData.engineCapacity);
    formData.append("rentalPrice", carData.rentalPrice);
    if (imageFile) {
      formData.append("carImage", imageFile);
    }

    const response = await axios.put(`${API_URL}/cars/${carId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    console.error("Error while updating car:", error);
    throw error;
  }
};
