import React, { useState, useEffect } from "react";
import { fetchReservations } from "../api/user";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";

const ReservationPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState("");

  const navigate = useNavigate();
  const serverUrl = "http://localhost:5000";

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");

    if (userId) {
      const socket = io(serverUrl);

      socket.emit("registerUser", userId);

      socket.on("reservationUpdated", (data) => {
        const { car, newStatus } = data;
        const modalMessage = `Twoja rezerwacja na samochód ${car.make} ${car.model} (${car.year}) została zmieniona na: ${newStatus}`;

        setModalContent(modalMessage);
        setShowModal(true);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, []);

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const data = await fetchReservations();

        if (data.data && data.data.length === 0) {
          setReservations([]);
          setError("");
        } else {
          const reservationsWithPrice = data.data.map((reservation) => ({
            ...reservation,
            totalCost: reservation.totalCost || 0,
          }));
          setReservations(reservationsWithPrice);
        }
      } catch (err) {
        setError("Nie udało się pobrać rezerwacji.");
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  const handleBackClick = () => {
    navigate("/user");
  };

  const closeModal = () => {
    setShowModal(false);
    setModalContent("");
  };

  if (loading || error) {
    return (
      <div className="user-dashboard">
        <div className="sidebar">
          <ul>
            <li onClick={handleBackClick}>Samochody</li>
            <li>Rezerwacje</li>
          </ul>
        </div>
        <div className="content-area">
          <p>{loading ? "Ładowanie..." : error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <div className="sidebar">
        <ul>
          <li onClick={handleBackClick}>Samochody</li>
          <li>Rezerwacje</li>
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

        <h1>Twoje Rezerwacje</h1>
        <div className="reservations-container">
          <table className="reservations-table">
            <thead>
              <tr>
                <th>Marka</th>
                <th>Data rozpoczęcia</th>
                <th>Data zakończenia</th>
                <th>Cena</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {reservations.length > 0 ? (
                reservations.map((reservation) => (
                  <tr key={reservation._id}>
                    <td>
                      {reservation.car.make} {reservation.car.model}
                    </td>
                    <td>
                      {new Date(reservation.startDate).toLocaleDateString()}
                    </td>
                    <td>
                      {new Date(reservation.endDate).toLocaleDateString()}
                    </td>
                    <td>{reservation.totalCost} PLN</td>
                    <td>{reservation.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">Brak dostępnych rezerwacji.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReservationPage;
