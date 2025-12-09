import axios from "axios";

export const fetchUsers = async () => {
  try {
    const response = await axios.get("http://localhost:5000/api/admin/users", {
      withCredentials: true,
    });
    return response.data.data;
  } catch (error) {
    console.error("Błąd podczas pobierania użytkowników:", error);
    throw error;
  }
};

export const deleteUser = async (userId) => {
  try {
    await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
      withCredentials: true,
    });
  } catch (err) {
    console.error("Błąd podczas usuwania użytkownika:", err);
    throw err;
  }
};

export const addUser = async (userData) => {
  try {
    await axios.post("http://localhost:5000/api/admin/users", userData, {
      withCredentials: true,
    });
  } catch (err) {
    console.error("Błąd podczas dodawania użytkownika:", err);
    throw err;
  }
};

export const updateUser = async (userId, updatedData) => {
  try {
    const dataToSend = { ...updatedData };
    if (!dataToSend.password) {
      delete dataToSend.password;
    }

    await axios.put(
      `http://localhost:5000/api/admin/users/${userId}`,
      dataToSend,
      {
        withCredentials: true,
      }
    );
  } catch (err) {
    console.error("Błąd podczas edytowania użytkownika:", err);
    throw err;
  }
};

export const searchUsers = async (query) => {
  try {
    const response = await axios.get(
      "http://localhost:5000/api/admin/users/search",
      {
        params: { query },
        withCredentials: true,
      }
    );
    console.log("Odpowiedź serwera:", response.data);
    return response.data.data;
  } catch (error) {
    console.error("Błąd podczas wyszukiwania użytkowników:", error);
    throw error;
  }
};

export const fetchReservations = async () => {
  try {
    const response = await axios.get(
      "http://localhost:5000/api/admin/reservations",
      {
        withCredentials: true,
      }
    );
    return response.data.data;
  } catch (error) {
    console.error("Błąd podczas pobierania rezerwacji:", error);
    throw error;
  }
};

export const deleteReservation = async (reservationId) => {
  try {
    await axios.delete(
      `http://localhost:5000/api/admin/reservations/${reservationId}`,
      {
        withCredentials: true,
      }
    );
  } catch (error) {
    console.error("Błąd podczas usuwania rezerwacji:", error);
    throw error;
  }
};

export const addReservation = async (reservationData) => {
  try {
    await axios.post(
      "http://localhost:5000/api/admin/reservations",
      reservationData,
      {
        withCredentials: true,
      }
    );
  } catch (error) {
    console.error("Błąd podczas dodawania rezerwacji:", error);
    throw error;
  }
};

export const updateReservation = async (reservationId, updatedData) => {
  try {
    await axios.put(
      `http://localhost:5000/api/admin/reservations/${reservationId}`,
      updatedData,
      {
        withCredentials: true,
      }
    );
  } catch (error) {
    console.error("Błąd podczas aktualizowania rezerwacji:", error);
    throw error;
  }
};
