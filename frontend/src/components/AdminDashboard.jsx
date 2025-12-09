import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchUsers,
  deleteUser,
  addUser,
  updateUser,
  searchUsers,
} from "../api/admin";
import UserTable from "./UserTable";
import UserForm from "./UserForm";
import SearchUsers from "./SearchUsers";

import CarForm from "./CarForm";
import CarTable from "./CarTable";
import { fetchCars, deleteCar, addCar, updateCar } from "../api/car";
import ReservationTable from "./ReservationTable";
import { fetchReservations, deleteReservation } from "../api/admin";
import io from "socket.io-client";
import { FaComment } from "react-icons/fa";

const AdminDashboard = () => {
  const [reservations, setReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(false);

  const loadReservations = async () => {
    setLoadingReservations(true);
    try {
      const reservationsData = await fetchReservations();

      const formattedReservations = reservationsData.map((reservation) => ({
        _id: reservation._id,
        clientName: `${reservation.user?.firstName || "Nieznane"} ${
          reservation.user?.lastName || ""
        }`,
        clientEmail: reservation.user?.email || "Brak emaila",
        carDetails: `${reservation.car?.make || "Nieznana marka"} ${
          reservation.car?.model || "Nieznany model"
        } (${reservation.car?.year || "Brak roku"})`,
        startDate: new Date(reservation.startDate).toLocaleDateString(),
        endDate: new Date(reservation.endDate).toLocaleDateString(),
        status: reservation.status || "Nieznany status",
      }));

      console.log("Sformatowane rezerwacje:", formattedReservations);
      setReservations(formattedReservations);
    } catch (error) {
      console.error("Błąd podczas ładowania rezerwacji:", error);
    } finally {
      setLoadingReservations(false);
    }
  };

  const handleDeleteReservation = async (reservationId) => {
    try {
      await deleteReservation(reservationId);
      alert("Rezerwacja usunięta!");
      loadReservations();
    } catch (err) {
      console.error("Błąd podczas usuwania rezerwacji:", err);
      alert("Nie udało się usunąć rezerwacji.");
    }
  };

  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("users");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "user",
  });
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const handleSearch = async (query) => {
    if (!query.trim()) {
      setFilteredUsers([]);
      return;
    }

    try {
      const usersData = await searchUsers(query);
      setFilteredUsers(usersData);
    } catch (error) {
      console.error("Błąd podczas wyszukiwania użytkowników:", error);
    }
  };
  useEffect(() => {
    const savedQuery = sessionStorage.getItem("searchQuery");
    if (savedQuery) {
      setSearchQuery(savedQuery);
    }
  }, []);
  const loggedUserId = sessionStorage.getItem("userId");

  const [cars, setCars] = useState([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [showCarForm, setShowCarForm] = useState(false);
  const [carFormData, setCarFormData] = useState({
    make: "",
    model: "",
    year: "",
    color: "",
    fuelType: "",
    engineCapacity: "",
    rentalPrice: "",
  });
  const [selectedCarImage, setSelectedCarImage] = useState(null);
  const [isEditingCar, setIsEditingCar] = useState(false);

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    if (role !== "admin") {
      navigate("/login");
    }
  }, [navigate]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const usersData = await fetchUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Błąd podczas ładowania użytkowników:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCars = async () => {
    setLoadingCars(true);
    try {
      const carsData = await fetchCars();
      setCars(carsData);
    } catch (error) {
      console.error("Błąd podczas ładowania samochodów:", error);
    } finally {
      setLoadingCars(false);
    }
  };

  useEffect(() => {
    if (activeSection === "users") {
      loadUsers();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === "cars") {
      loadCars();
    }
  }, [activeSection]);

  const handleDeleteUser = async (userId) => {
    try {
      await deleteUser(userId);
      alert("Użytkownik usunięty!");
      loadUsers();
    } catch (err) {
      console.error("Błąd podczas usuwania użytkownika:", err);
      alert("Nie udało się usunąć użytkownika.");
    }
  };

  const handleDeleteCar = async (carId) => {
    try {
      await deleteCar(carId);
      alert("Samochód usunięty!");
      loadCars();
    } catch (err) {
      console.error("Błąd podczas usuwania samochodu:", err);
      alert("Nie udało się usunąć samochodu.");
    }
  };

  const handleUpdateUser = (user) => {
    setIsEditingUser(true);
    setFormData({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: "",
      role: user.role,
    });
    setShowUserForm(true);
  };

  const handleEditCar = (car) => {
    setIsEditingCar(true);
    setCarFormData(car);
    setSelectedCarImage(null);
    setShowCarForm(true);
  };

  const handleUserInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    setErrors({ ...errors, [name]: "" });
  };

  const handleCarInputChange = (e) => {
    const { name, value } = e.target;
    setCarFormData({
      ...carFormData,
      [name]: value,
    });
  };

  const handleCarImageChange = (e) => {
    setSelectedCarImage(e.target.files[0]);
  };

  const validateUserForm = () => {
    let isValid = true;
    const newErrors = {};

    if (!formData.firstName) {
      newErrors.firstName = "Imię jest wymagane.";
      isValid = false;
    }
    if (!formData.lastName) {
      newErrors.lastName = "Nazwisko jest wymagane.";
      isValid = false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = "Podaj poprawny email.";
      isValid = false;
    }

    if (
      !isEditingUser &&
      (!formData.password || formData.password.length < 8)
    ) {
      newErrors.password = "Hasło musi mieć co najmniej 8 znaków.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmitUser = async (e) => {
    e.preventDefault();
    if (!validateUserForm()) return;

    try {
      if (isEditingUser) {
        await updateUser(formData._id, formData);
        alert("Użytkownik zaktualizowany!");
      } else {
        await addUser(formData);
        alert("Użytkownik dodany!");
      }
      setShowUserForm(false);
      loadUsers();
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        role: "user",
      });
      setIsEditingUser(false);
    } catch (err) {
      console.error("Błąd podczas zapisywania użytkownika:", err);
      alert("Błąd podczas zapisywania użytkownika.");
    }
  };

  const handleSubmitCar = async (e) => {
    e.preventDefault();

    try {
      if (isEditingCar) {
        await updateCar(carFormData._id, carFormData, selectedCarImage);
        alert("Samochód zaktualizowany!");
      } else {
        await addCar(carFormData, selectedCarImage);
        alert("Samochód dodany!");
      }
      setShowCarForm(false);
      loadCars();
      setCarFormData({
        make: "",
        model: "",
        year: "",
        color: "",
        fuelType: "",
        engineCapacity: "",
        rentalPrice: "",
      });
      setSelectedCarImage(null);
      setIsEditingCar(false);
    } catch (err) {
      console.error("Błąd podczas zapisywania samochodu:", err);
      alert("Błąd podczas zapisywania samochodu.");
    }
  };
  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const [otherUsers, setOtherUsers] = useState([]);
  const [lastSentMessage, setLastSentMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const adminId = "6786bfa3232425c9d831d2cf";
  useEffect(() => {
    const fetchAndFilterUsers = async () => {
      try {
        const allUsers = await fetchUsers();
        const loggedInUserId = sessionStorage.getItem("userId");

        const filteredUsers = allUsers.filter(
          (user) => user._id !== loggedInUserId
        );

        console.log("Pobrani użytkownicy:", filteredUsers);
        setOtherUsers(filteredUsers);
      } catch (error) {
        console.error("Błąd podczas pobierania użytkowników:", error);
      }
    };

    fetchAndFilterUsers();
  }, []);

  useEffect(() => {
    const socketConnection = io("http://localhost:5000", {
      query: { userId: adminId, role: "admin" },
    });

    socketConnection.on("connect", () => {
      console.log("Połączono z WebSocket, ID socketu:", socketConnection.id);
    });

    socketConnection.on("disconnect", () => {
      console.log("Rozłączono z WebSocket");
    });

    socketConnection.on("receiveMessage", (data) => {
      const { message, senderId } = data;
      if (!senderId || !message) return;

      setMessages((prevMessages) => {
        const newMessages = { ...prevMessages };
        if (!newMessages[senderId]) {
          newMessages[senderId] = [];
        }

        if (newMessages[senderId].some((msg) => msg.text === message)) {
          return prevMessages;
        }

        newMessages[senderId].push({
          text: message,
          sender: senderId === adminId ? "admin" : "user",
        });

        return newMessages;
      });
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSelectUser = (userId) => {
    setSelectedUser(userId);
    socket.emit("joinUserRoom", `${adminId}-${userId}`);
  };

  const sendMessage = () => {
    if (socket && message.trim() && selectedUser && !isSending) {
      setIsSending(true);

      setMessages((prevMessages) => {
        const newMessages = { ...prevMessages };

        if (!newMessages[selectedUser]) {
          newMessages[selectedUser] = [];
        }

        const isDuplicate = newMessages[selectedUser].some(
          (msg) => msg.text === message
        );

        if (!isDuplicate) {
          newMessages[selectedUser].push({ text: message, sender: "admin" });
        } else {
        }

        return newMessages;
      });

      socket.emit("sendMessageToUser", {
        message,
        recipientId: selectedUser,
      });

      setLastSentMessage(message);
      setMessage("");

      setTimeout(() => {
        setIsSending(false);
      }, 500);
    }
  };

  const renderMessages = () => {
    if (!selectedUser || !messages[selectedUser]) {
      return (
        <div className="no-messages">Brak wiadomości z użytkownikiem.</div>
      );
    }

    return messages[selectedUser].map((msg, idx) => (
      <div
        key={idx}
        className={`message ${msg.sender === "admin" ? "sent" : "received"}`}
      >
        {msg.text}
      </div>
    ));
  };

  const renderContent = () => {
    switch (activeSection) {
      case "users":
        return (
          <div className="section-content">
            <h2>Użytkownicy</h2>
            <SearchUsers
              query={searchQuery}
              setQuery={setSearchQuery}
              onSearch={handleSearch}
            />
            <UserTable
              users={filteredUsers.length > 0 ? filteredUsers : users}
              loading={loading}
              loggedUserId={loggedUserId}
              onDelete={handleDeleteUser}
              onEdit={handleUpdateUser}
              onAddUser={() => setShowUserForm(true)}
            />
          </div>
        );
      case "cars":
        return (
          <div className="section-content">
            <CarTable
              cars={cars}
              loading={loadingCars}
              onDelete={handleDeleteCar}
              onEdit={handleEditCar}
              onAddCar={() => setShowCarForm(true)}
            />
          </div>
        );
      case "reservations":
        return (
          <div className="section-content">
            <ReservationTable
              reservations={reservations}
              loading={loadingReservations}
              onDelete={handleDeleteReservation}
              onEdit={(reservation) =>
                console.log("Edytowanie rezerwacji", reservation)
              }
            />
          </div>
        );
      default:
        return <div>Wybierz opcję z menu po lewej stronie.</div>;
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="sidebar">
        <ul>
          <li onClick={() => setActiveSection("users")}>Użytkownicy</li>
          <li onClick={() => setActiveSection("cars")}>Samochody</li>
          <li
            onClick={() => {
              setActiveSection("reservations");
              loadReservations();
            }}
          >
            Rezerwacje
          </li>
        </ul>
      </div>
      <div className="content-area">
        <h1>Witaj na stronie Admina</h1>
        {renderContent()}
      </div>

      {showUserForm && (
        <UserForm
          formData={formData}
          isEditing={isEditingUser}
          errors={errors}
          onInputChange={handleUserInputChange}
          onSubmit={handleSubmitUser}
          onClose={() => setShowUserForm(false)}
        />
      )}
      {showCarForm && (
        <CarForm
          formData={carFormData}
          isEditing={isEditingCar}
          onInputChange={handleCarInputChange}
          onImageChange={handleCarImageChange}
          onSubmit={handleSubmitCar}
          onClose={() => setShowCarForm(false)}
        />
      )}
      <div>
        <button onClick={toggleChat} className="chat-toggle-btn">
          <FaComment size={24} color="#ffffff" />
        </button>

        {isOpen && (
          <div className="chat-container">
            <div className="chat-title">Czat z użytkownikami</div>

            <div className="user-select">
              <label htmlFor="userSelect">Wybierz użytkownika</label>
              <select
                id="userSelect"
                onChange={(e) => handleSelectUser(e.target.value)}
                value={selectedUser || ""}
              >
                <option value="">Wybierz użytkownika</option>
                {otherUsers.length > 0 ? (
                  otherUsers.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.firstName} {user.lastName}{" "}
                    </option>
                  ))
                ) : (
                  <option disabled>Brak użytkowników</option>
                )}
              </select>
            </div>

            <div className="messages-box">
              <div className="messages">{renderMessages()}</div>
            </div>

            <div className="input-box">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Wpisz wiadomość"
              />
              <button onClick={sendMessage} disabled={!message.trim()}>
                Wyślij
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
