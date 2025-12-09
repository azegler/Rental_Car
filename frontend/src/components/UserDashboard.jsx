import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchCars } from "../api/user";
import io from "socket.io-client";
import { FaComment } from "react-icons/fa";

const UserDashboard = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [advertisements, setAdvertisements] = useState([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [adBgColor, setAdBgColor] = useState("#FF5733");
  const [reservationStatus, setReservationStatus] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState("");

  const serverUrl = "http://localhost:5000";
  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");

    if (userId) {
      const socket = io("http://localhost:5000");

      socket.emit("registerUser", userId);

      socket.on("advertisement", (data) => {
        setAdvertisements((prevAds) => {
          const exists = prevAds.some(
            (ad) => ad.title === data.title && ad.content === data.content
          );
          if (!exists) {
            return [...prevAds, data];
          }
          return prevAds;
        });
      });

      socket.on("reservationUpdated", (data) => {
        const { car, newStatus } = data;
        const modalMessage = `Twoja rezerwacja na samochód ${car.make} ${car.model} (${car.year}) została zmieniona na: ${newStatus}`;
        setModalContent(modalMessage);
        setShowModal(true);
      });

      return () => {
        socket.disconnect();
      };
    } else {
      console.error("Brak userId w sessionStorage");
    }
  }, []);

  useEffect(() => {
    const getCars = async () => {
      try {
        const response = await fetchCars();
        if (response.status === "success" && Array.isArray(response.data)) {
          setCars(response.data);
        } else {
          setError("Otrzymano niepoprawne dane.");
        }
      } catch (err) {
        setError("Nie udało się pobrać samochodów.");
      } finally {
        setLoading(false);
      }
    };

    getCars();

    const adInterval = setInterval(() => {
      setCurrentAdIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % advertisements.length;
        const colors = [
          "#FF4C4C",
          "#FFCC00",
          "#00FF7F",
          "#0066FF",
          "#8000FF",
          "#FF1493",
        ];
        setAdBgColor(colors[nextIndex]);
        return nextIndex;
      });
    }, 5000);

    return () => {
      clearInterval(adInterval);
    };
  }, [advertisements]);

  const handleRentNowClick = (carId) => {
    navigate(`/car/${carId}`);
  };

  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState("");
  const [userMessages, setUserMessages] = useState({});
  const [isOpen, setIsOpen] = useState(false);
  const adminId = "6786bfa3232425c9d831d2cf";
  const userId = sessionStorage.getItem("userId");
  const userRoom = `${adminId}-${userId}`;
  const [lastSentMessage, setLastSentMessage] = useState("");

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleReceivedMessage = (data) => {
    const { message, senderId } = data;

    if (!senderId || !message) {
      console.error("Brak senderId lub message w wiadomości:", data);
      return;
    }

    setUserMessages((prevMessages) => {
      const newMessages = { ...prevMessages };

      if (
        newMessages[adminId] &&
        newMessages[adminId].some((msg) => msg.text === message)
      ) {
        return prevMessages;
      }

      if (!newMessages[senderId]) {
        newMessages[senderId] = [];
      }

      newMessages[senderId].push({
        text: message,
        sender: senderId === adminId ? "other" : "you",
      });

      return newMessages;
    });
  };

  const sendMessageToAdmin = (message) => {
    if (socket && message.trim() && message !== lastSentMessage) {
      const userRoom = `${adminId}-${userId}`;

      socket.emit("sendMessageToAdmin", {
        message,
        userRoom,
        userId,
      });

      setUserMessages((prevMessages) => {
        const newMessages = { ...prevMessages };
        if (!newMessages[adminId]) {
          newMessages[adminId] = [];
        }

        if (!newMessages[adminId].some((msg) => msg.text === message)) {
          newMessages[adminId].push({ text: message, sender: "you" });
        }

        return newMessages;
      });

      setLastSentMessage(message);
      setMessage("");
    }
  };

  const renderMessagesForAdmin = () => {
    if (userMessages[adminId]) {
      return userMessages[adminId].map((msg, idx) => (
        <div
          key={idx}
          className={`message ${msg.sender === "you" ? "sent" : "received"}`}
        >
          {msg.text}
        </div>
      ));
    } else {
      return (
        <div className="no-messages">Brak wiadomości z administratorem.</div>
      );
    }
  };

  useEffect(() => {
    const socketConnection = io("http://localhost:5000", {
      query: { userId, role: "user" },
    });

    socketConnection.on("connect", () => {
      console.log("Połączono z WebSocket, ID socketu:", socketConnection.id);
    });

    socketConnection.on("disconnect", () => {
      console.log("Rozłączono z WebSocket");
    });

    socketConnection.on("receiveMessage", (data) => {
      handleReceivedMessage(data);
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.off("receiveMessage");
      socketConnection.disconnect();
    };
  }, [userId]);

  const closeModal = () => {
    setShowModal(false);
    setModalContent("");
  };

  return (
    <div className="user-dashboard">
      <div className="sidebar">
        <ul>
          <li onClick={() => navigate("/user")}>Samochody</li>
          <li onClick={() => navigate("/reservations")}>Rezerwacje</li>
        </ul>
      </div>

      <div className="content-area">
        {showModal && (
          <div className="new-modal-overlay">
            <div className="new-modal-content">
              <p>{modalContent}</p>
              <button onClick={closeModal} className="new-btn-close-modal">
                Zamknij
              </button>
            </div>
          </div>
        )}

        <div
          className="info-container"
          style={{
            backgroundColor: adBgColor,
            padding: "20px",
            marginBottom: "20px",
            borderRadius: "8px",
            color: "#fff",
            transition: "background-color 0.5s ease",
          }}
        >
          {advertisements.length > 0 && (
            <div>
              <h3>{advertisements[currentAdIndex]?.title}</h3>
              <p>{advertisements[currentAdIndex]?.content}</p>
            </div>
          )}
        </div>

        <h1>Witaj na stronie Użytkownika</h1>

        {loading ? (
          <p>Ładowanie samochodów...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <div className="car-container">
            {cars.map((car) => (
              <div key={car._id} className="car-card">
                <div className="car-image-container">
                  <img
                    src={`${serverUrl}${car.carImageUrl}`}
                    alt={`${car.make} ${car.model}`}
                    className="car-image"
                  />
                </div>
                <div className="car-details">
                  <h3>
                    {car.make} {car.model}
                  </h3>
                  <p>
                    {car.year} | Kolor: {car.color}
                  </p>
                  <p>Cena: {car.rentalPrice} PLN</p>
                  <button
                    className="rent-button"
                    onClick={() => handleRentNowClick(car._id)}
                  >
                    Wynajmij teraz
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <button onClick={toggleChat} className="chat-toggle-btn">
          <FaComment size={24} color="#ffffff" />
        </button>

        {isOpen && (
          <div className="chat-container">
            <div className="chat-box">
              <div className="chat-title">Wiadomości z Administratorem</div>
              <div className="messages-box">
                <div className="messages">{renderMessagesForAdmin()}</div>
              </div>
              <div className="input-box">
                <input
                  type="text"
                  placeholder="Wpisz wiadomość"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && sendMessageToAdmin(message)
                  }
                />
                <button
                  onClick={() => sendMessageToAdmin(message)}
                  disabled={!message}
                >
                  Wyślij
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
