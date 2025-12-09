import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const loginUser = async (formData) => {
  try {
    const res = await axios.post(`${API_URL}/auth/login`, formData, {
      withCredentials: true,
    });

    console.log("Login response:", res.data);

    const { userId, token } = res.data;

    sessionStorage.setItem("userId", userId);

    sessionStorage.setItem("authToken", token);

    return res.data;
  } catch (err) {
    if (err.response && err.response.status === 401) {
      throw new Error("Nieprawidłowe dane logowania");
    }
    throw new Error("Wystąpił błąd podczas logowania");
  }
};

export const registerUser = async (formData) => {
  const res = await axios.post(`${API_URL}/auth/register`, formData);
  return res.data;
};

export const logoutUser = async () => {
  try {
    const response = await axios.post(
      `${API_URL}/auth/logout`,
      {},
      { withCredentials: true }
    );
    console.log(response.data);

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    return true;
  } catch (err) {
    console.error("Logout error:", err);
    throw new Error("Błąd podczas wylogowywania. Spróbuj ponownie.");
  }
};
