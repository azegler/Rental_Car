import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCarById } from "../api/user";
import axios from "axios";

const CarDetails = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [carDetails, setCarDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalCost, setTotalCost] = useState(0);
  const [reservationMessage, setReservationMessage] = useState("");
  const [reservationError, setReservationError] = useState("");
  const [dateError, setDateError] = useState("");
  const [existingReservationError, setExistingReservationError] = useState("");

  useEffect(() => {
    const getCarDetails = async () => {
      try {
        const carData = await fetchCarById(carId);
        setCarDetails(carData);
      } catch (err) {
        setError("Nie udało się załadować szczegółów samochodu.");
      } finally {
        setLoading(false);
      }
    };

    getCarDetails();
  }, [carId]);

  const calculateTotalCost = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffInTime = end - start;
      const diffInDays = diffInTime / (1000 * 3600 * 24);

      if (diffInDays > 0) {
        const total = diffInDays * carDetails.rentalPrice;
        setTotalCost(total);
      } else {
        setTotalCost(0);
      }
    }
  };

  useEffect(() => {
    calculateTotalCost();
  }, [startDate, endDate, carDetails]);

  const handleBackClick = () => {
    navigate("/user");
  };

  const handleReservationSubmit = async (e) => {
    e.preventDefault();

    if (new Date(endDate) <= new Date(startDate)) {
      setDateError(
        "Data zakończenia nie może być wcześniejsza niż data rozpoczęcia."
      );
      return;
    }

    if (!startDate || !endDate) {
      setReservationError("Wszystkie pola są wymagane.");
      return;
    }

    setDateError("");
    setExistingReservationError("");

    try {
      const reservationCheck = await axios.get(
        `http://localhost:5000/api/reservations/check/${carId}?startDate=${startDate}&endDate=${endDate}`,
        { withCredentials: true }
      );

      if (reservationCheck.data.status === "error") {
        setExistingReservationError(reservationCheck.data.message);
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/api/reservations",
        {
          carId,
          startDate,
          endDate,
        },
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        setReservationMessage(response.data.message);
        setStartDate("");
        setEndDate("");
        setTotalCost(0);
      }
    } catch (err) {
      setReservationError("Błąd podczas tworzenia rezerwacji.");
    }
  };

  if (loading) return <p>Ładowanie...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="user-dashboard">
      <div className="sidebar">
        <ul>
          <li className="sidebar-item" onClick={handleBackClick}>
            Samochody
          </li>
          <li
            className="sidebar-item"
            onClick={() => navigate("/reservations")}
          >
            Rezerwacje
          </li>
        </ul>
      </div>

      <div className="content-area">
        <div className="car-details-container">
          {carDetails && (
            <div className="car-details-box">
              <div className="car-image-section-details">
                <img
                  src={`http://localhost:5000${carDetails.carImageUrl}`}
                  alt={`${carDetails.make} ${carDetails.model}`}
                  className="car-image-details"
                />
              </div>

              <div className="car-info-section-details">
                <h1 className="car-title">
                  {carDetails.make} {carDetails.model}
                </h1>
                <div className="car-sub-info">
                  <p className="car-year-color">
                    <span>Rok: {carDetails.year}</span>
                    <span>Kolor: {carDetails.color}</span>
                    <span>Cena: {carDetails.rentalPrice} PLN/dzień</span>
                  </p>
                </div>

                <h2 className="reservation-heading">Rezerwuj teraz</h2>
                {reservationMessage && (
                  <p className="success-message">{reservationMessage}</p>
                )}
                {reservationError && (
                  <p className="error-message">{reservationError}</p>
                )}
                {dateError && <p className="error-message">{dateError}</p>}
                {existingReservationError && (
                  <p className="error-message">{existingReservationError}</p>
                )}

                <form
                  onSubmit={handleReservationSubmit}
                  className="reservation-form"
                >
                  <div className="reservation-block">
                    <label>Data rozpoczęcia:</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>

                  <div className="reservation-block">
                    <label>Data zakończenia:</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>

                  <div className="reservation-block">
                    <p>
                      <strong>Całkowita cena: {totalCost} PLN</strong>
                    </p>
                  </div>

                  <button type="submit" className="reserve-button">
                    Zarezerwuj
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CarDetails;
